type Week9SessionContext = {
  selected_week: number;
  current_module: number;
  current_run_number: number;
  is_module_started: boolean;
};

type Week9ContractIdentity = {
  version: unknown;
  moduleId: unknown;
  runNumber: unknown;
};

export function shouldLoadWeek9StudentContract(session: Week9SessionContext) {
  return session.selected_week === 9
    && (session.current_module === 1 || session.current_module === 2)
    && session.current_run_number > 0
    && session.is_module_started;
}

export function week9ContractMatchesSession(contract: Week9ContractIdentity | null | undefined, session: Week9SessionContext) {
  if (!contract) return false;
  return (contract.version === "v1" || contract.version === "v2")
    && contract.moduleId === session.current_module
    && contract.runNumber === session.current_run_number;
}
