export const scheduleReminders = async (_sub: {
  id: string;
  renewalDate: Date;
}) => {};

export const rescheduleReminders = async (
  _sub: { id: string; renewalDate: Date },
  _oldRunId?: string | null,
) => {};

export const cancelReminders = async (_runId?: string | null) => {};