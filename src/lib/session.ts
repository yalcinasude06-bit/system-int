import type { ModuleDraft, ModuleId, Session, Student, StudentProfile, Submission } from "@/types";
import { requireSupabase } from "./supabase";
import { shouldLoadWeek9StudentContract, week9ContractMatchesSession } from "./week9StudentContract";
import { shouldLoadWeek10StudentContract, week10ContractMatchesSession, type Week10ContractIdentity } from "./week10StudentContract";

type DatabaseFailure = { code?: string; message?: string };

export type DraftSaveResult = {
  saved: boolean;
  reason?: "already-submitted" | "module-closed-or-stale" | string;
};

export function recordWeek9Performance(metric: string, startedAt: number, details: Record<string, string | number | boolean> = {}) {
  if (typeof window === "undefined" || typeof performance === "undefined") return;
  const endedAt = performance.now();
  const durationMs = Math.round((endedAt - startedAt) * 10) / 10;
  performance.measure(metric, { start: startedAt, end: endedAt });
  window.dispatchEvent(new CustomEvent("week9:performance", {
    detail: { metric, durationMs, ...details },
  }));
}

const transientDatabaseCodes = new Set([
  "08000", "08003", "08006", "40001", "40P01", "53300", "55P03", "57014",
  "PGRST000", "PGRST001", "PGRST002",
]);

function databaseFailure(error: unknown): DatabaseFailure {
  return typeof error === "object" && error !== null ? error as DatabaseFailure : {};
}

function logDatabaseFailure(operation: "submit_module_once" | "save_module_draft", error: unknown) {
  const failure = databaseFailure(error);
  console.error(`[database:${operation}]`, {
    code: failure.code || "unknown",
    message: failure.message || "Database request failed",
  });
}

function isTransientDatabaseFailure(error: unknown) {
  const failure = databaseFailure(error);
  const message = failure.message || (error instanceof Error ? error.message : "");
  return Boolean(
    (failure.code && transientDatabaseCodes.has(failure.code))
    || /fetch|network|timeout|connection|too many|temporarily|resource/i.test(message),
  );
}

function readableDatabaseError(error: unknown, fallback: string) {
  const message = databaseFailure(error).message || (error instanceof Error ? error.message : "");
  if (/session (?:is not active|was not found)/i.test(message)) return new Error("Oturum bulunamadı veya sona erdi.");
  if (/student does not belong/i.test(message)) return new Error("Katılımcı kaydı bulunamadı. Lütfen yeniden katılın.");
  if (/stale module round|not open for this run|module-closed-or-stale/i.test(message)) return new Error("Bu tur sona erdi. Güncel tur yükleniyor.");
  if (databaseFailure(error).code === "23505") return new Error("Benzersiz PIN üretilemedi. Lütfen tekrar deneyin.");
  if (isTransientDatabaseFailure(error)) return new Error("Veritabanı şu anda yoğun. Lütfen birkaç saniye sonra tekrar deneyin.");
  return new Error(message || fallback);
}

function retryDelay(attempt: number) {
  const base = Math.min(180 * (2 ** attempt), 1800);
  return new Promise((resolve) => setTimeout(resolve, base + Math.floor(Math.random() * 140)));
}

export async function joinSession(
  pin: string,
  studentNumber: string,
  fullName: string,
  avatar: string,
): Promise<Student> {
  const client = requireSupabase();
  let lastError: unknown;

  for (let attempt = 0; attempt < 5; attempt += 1) {
    try {
      const { data, error } = await client.rpc("join_session_student", {
        target_pin: pin,
        target_student_number: studentNumber.trim(),
        target_full_name: fullName.trim(),
        target_avatar: avatar,
      });
      if (error) throw error;
      if (!data) throw new Error("Öğrenci kaydı oluşturulamadı.");
      return data as Student;
    } catch (caught) {
      lastError = caught;
      if (!isTransientDatabaseFailure(caught) || attempt === 4) break;
      await retryDelay(attempt);
    }
  }

  throw readableDatabaseError(lastError, "Derse katılınamadı.");
}

export interface StudentGameState {
  session: Session;
  student: Student;
  profile: StudentProfile | null;
  submissions: Submission[];
  classmates: Student[];
  feedback_keys: string[];
  draft?: ModuleDraft | null;
  week9_contract?: Week9StudentContract | null;
  week10_contract?: Week10StudentContract | null;
}

export interface Week9StudentContract {
  version: "v1" | "v2";
  moduleId: 1 | 2;
  runNumber: number;
  poolId: string | null;
  questionIds: string[];
  optionIds: string[][];
}

export interface Week10StudentContract {
  version: "v1" | "v2" | "v3" | "v4";
  gameId?: string;
  moduleId: 1 | 2;
  runNumber: number;
  questionIds: string[];
  correctGroups?: Record<string, string> | null;
  answerKey?: Record<string, string> | null;
  optimalCategoryIds?: Record<string, string[]> | null;
}

export interface StudentSessionStatus {
  session: Session;
  student: Pick<Student, "id" | "score" | "session_score" | "last_active">;
}

export async function getStudentGameState(pin: string, studentId: string): Promise<StudentGameState> {
  const client = requireSupabase();
  let lastError: unknown;

  for (let attempt = 0; attempt < 4; attempt += 1) {
    try {
      const { data, error } = await client.rpc("get_student_game_state", {
        target_pin: pin,
        target_student_id: studentId,
      });
      if (error) throw error;
      if (!data) throw new Error("Oyun durumu yüklenemedi.");
      const state = data as StudentGameState;
      if (shouldLoadWeek9StudentContract(state.session)) {
        const { data: contract, error: contractError } = await client.rpc("get_week9_student_contract", {
          target_pin: pin,
          target_student_id: studentId,
        });
        if (contractError) throw contractError;
        const parsedContract = contract as Week9StudentContract;
        if (!week9ContractMatchesSession(parsedContract, state.session)) {
          if (attempt < 3) {
            await retryDelay(attempt);
            continue;
          }
          throw new Error("Oturum durumu yüklenemedi.");
        }
        state.week9_contract = parsedContract;
      }
      if (shouldLoadWeek10StudentContract(state.session)) {
        let { data: contract, error: contractError } = await client.rpc("get_week10_student_contract_v4", {
          target_pin: pin,
          target_student_id: studentId,
        });
        // Safe rollout fallback: before the additive v4 RPC exists, keep
        // serving the established v1/v2/v3 contract for this same run.
        if (contractError?.code === "PGRST202") {
          const legacy = await client.rpc("get_week10_student_contract_v3", { target_pin: pin, target_student_id: studentId });
          contract = legacy.data;
          contractError = legacy.error;
        }
        if (contractError) throw contractError;
        const parsedContract = contract as Week10StudentContract;
        if (!week10ContractMatchesSession(parsedContract as Week10ContractIdentity, state.session)) {
          if (attempt < 3) {
            await retryDelay(attempt);
            continue;
          }
          throw new Error("Oturum durumu yüklenemedi.");
        }
        state.week10_contract = parsedContract;
      }
      return state;
    } catch (caught) {
      lastError = caught;
      if (!isTransientDatabaseFailure(caught) || attempt === 3) break;
      await retryDelay(attempt);
    }
  }

  throw readableDatabaseError(lastError, "Oturum yüklenemedi.");
}

export async function getStudentSessionStatus(pin: string, studentId: string): Promise<StudentSessionStatus> {
  const client = requireSupabase();
  const { data, error } = await client.rpc("get_student_session_status", {
    target_pin: pin,
    target_student_id: studentId,
  });
  if (error) throw readableDatabaseError(error, "Oturum durumu yüklenemedi.");
  if (!data) throw new Error("Oturum durumu yüklenemedi.");
  return data as StudentSessionStatus;
}

export async function saveSubmission(input: {
  sessionId: string;
  studentId: string;
  studentNumber: string;
  weekId: number;
  moduleId: ModuleId;
  expectedRunNumber: number;
  stage: number;
  payload: Record<string, unknown>;
  score: number;
}): Promise<{ submission: Submission; wasNew: boolean }> {
  const client = requireSupabase();
  const { data, error } = await client
    .rpc("submit_module_once", {
      target_session_id: input.sessionId,
      target_student_id: input.studentId,
      target_week_id: input.weekId,
      target_module_id: input.moduleId,
      expected_run_number: input.expectedRunNumber,
      target_stage: input.stage,
      new_payload: input.payload,
      new_score: input.score,
    });
  if (error) {
    logDatabaseFailure("submit_module_once", error);
    throw readableDatabaseError(error, "Gönderim kaydedilemedi.");
  }
  const result = data as { submission: Submission; was_new: boolean };
  return { submission: result.submission, wasNew: result.was_new };
}

export async function saveModuleDraft(input: {
  sessionId: string;
  studentId: string;
  weekId: number;
  moduleId: ModuleId;
  expectedRunNumber: number;
  stage: number;
  payload: Record<string, unknown>;
  score: number;
  answeredCount: number;
  revision: number;
}): Promise<DraftSaveResult> {
  const client = requireSupabase();
  let lastError: unknown;
  const measureWeek9V2 = input.weekId === 9 && input.payload.contentVersion === "v2";
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const rpcStartedAt = measureWeek9V2 && typeof performance !== "undefined" ? performance.now() : 0;
    let rpcOutcome = "success";
    try {
      const { data, error } = await client.rpc("save_module_draft", {
        target_session_id: input.sessionId,
        target_student_id: input.studentId,
        target_week_id: input.weekId,
        target_module_id: input.moduleId,
        expected_run_number: input.expectedRunNumber,
        target_stage: input.stage,
        new_payload: input.payload,
        new_score: input.score,
        new_answered_count: input.answeredCount,
        new_revision: input.revision,
      });
      if (error) throw error;
      const result = data as DraftSaveResult | null;
      return { saved: Boolean(result?.saved), reason: result?.reason };
    } catch (caught) {
      rpcOutcome = "error";
      lastError = caught;
    } finally {
      if (measureWeek9V2 && rpcStartedAt > 0) {
        recordWeek9Performance("week9:save_module_draft_rpc", rpcStartedAt, {
          attempt: attempt + 1,
          outcome: rpcOutcome,
        });
      }
    }
    if (!isTransientDatabaseFailure(lastError) || attempt === 2) break;
    await retryDelay(attempt);
  }
  logDatabaseFailure("save_module_draft", lastError);
  throw readableDatabaseError(lastError, "Taslak ilerleme kaydedilemedi.");
}

export async function submitModuleFeedback(input: {
  sessionId: string;
  studentId: string;
  weekId: number;
  moduleId: ModuleId;
  expectedRunNumber: number;
  funRating: number;
  difficultyRating: number;
  comment: string;
}): Promise<{ wasNew: boolean }> {
  const client = requireSupabase();
  const { data, error } = await client.rpc("submit_module_feedback", {
    target_session_id: input.sessionId,
    target_student_id: input.studentId,
    target_week_id: input.weekId,
    target_module_id: input.moduleId,
    expected_run_number: input.expectedRunNumber,
    target_fun_rating: input.funRating,
    target_difficulty_rating: input.difficultyRating,
    target_comment: input.comment.trim().slice(0, 500),
  });
  if (error) throw readableDatabaseError(error, "Geri bildirim gönderilemedi.");
  const result = data as { was_new?: boolean } | null;
  return { wasNew: Boolean(result?.was_new) };
}
