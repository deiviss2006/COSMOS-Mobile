export type MissionRecord = {
  version: 1;
  bestScore: number;
  bestSamples: number;
};

export type RecordLoad = {
  record: MissionRecord;
  warning?: string;
};

export const EMPTY_RECORD: MissionRecord = {
  version: 1,
  bestScore: 0,
  bestSamples: 0,
};

function isMissionRecord(value: unknown): value is MissionRecord {
  return typeof value === 'object'
    && value !== null
    && 'version' in value
    && value.version === 1
    && 'bestScore' in value
    && Number.isSafeInteger(value.bestScore)
    && typeof value.bestScore === 'number'
    && value.bestScore >= 0
    && 'bestSamples' in value
    && Number.isSafeInteger(value.bestSamples)
    && typeof value.bestSamples === 'number'
    && value.bestSamples >= 0;
}

export function parseMissionRecord(raw: string | null): RecordLoad {
  if (raw === null) return { record: EMPTY_RECORD };

  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error;
    return {
      record: EMPTY_RECORD,
      warning: 'El registro local estaba da├▒ado; se inicia un r├®cord vac├¡o.',
    };
  }

  if (!isMissionRecord(value)) {
    return {
      record: EMPTY_RECORD,
      warning: 'El formato del registro local no es compatible; se inicia un r├®cord vac├¡o.',
    };
  }

  return {
    record: {
      version: 1,
      bestScore: value.bestScore,
      bestSamples: value.bestSamples,
    },
  };
}

export function updateMissionRecord(
  current: MissionRecord,
  score: number,
  samples: number,
): MissionRecord {
  if (score < current.bestScore || (score === current.bestScore && samples <= current.bestSamples)) {
    return current;
  }

  return {
    version: 1,
    bestScore: score,
    bestSamples: samples,
  };
}
