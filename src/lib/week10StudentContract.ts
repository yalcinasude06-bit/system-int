type Week10SessionContext = {
  selected_week: number;
  current_module: number;
  current_run_number: number;
  is_module_started: boolean;
  module_stage: number;
};

export type Week10ContractIdentity = {
  version?: unknown;
  moduleId?: unknown;
  runNumber?: unknown;
  questionIds?: unknown;
  correctGroups?: unknown;
  gameId?: unknown;
};

export function shouldLoadWeek10StudentContract(session: Week10SessionContext) {
  return session.selected_week === 10
    && (session.current_module === 1 || session.current_module === 2)
    && session.current_run_number > 0
    && (session.is_module_started || session.module_stage >= 3);
}

export function week10ContractMatchesSession(contract: Week10ContractIdentity | null | undefined, session: Week10SessionContext) {
  if (!contract || !["v1", "v2", "v3", "v4"].includes(String(contract.version)) || contract.moduleId !== session.current_module || contract.runNumber !== session.current_run_number) return false;
  if (contract.version === "v2" && contract.gameId !== (session.current_module === 1 ? "week-10-problem-funnel-v2" : "week-10-quality-operation-v2")) return false;
  if (contract.version === "v3" && contract.gameId !== (session.current_module === 1 ? "week-10-error-hunt-v3" : "week-10-domino-effect-v3")) return false;
  if (contract.version === "v4" && (session.current_module !== 2 || contract.gameId !== "week-10-loss-chase-v4")) return false;
  return Array.isArray(contract.questionIds)
    && contract.questionIds.length === 5
    && contract.questionIds.every((id) => typeof id === "string")
    && new Set(contract.questionIds).size === 5;
}
