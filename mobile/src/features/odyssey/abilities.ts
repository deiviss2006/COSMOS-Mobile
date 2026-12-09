
import {
  getUpgradeStats,
  type UpgradeLevels,
} from './upgrades';

export const QUANTUM_CONFIG = {
  maxCharge: 100,
  chargePerSecond: 2,
  chargePerKill: 8,
  duration: 1.5,
  baseDamage: 300,
} as const;

export type AbilityState = {
  charge: number;
  remaining: number;
  activations: number;
};

export function createAbilityState(): AbilityState {
  return {
    charge: 0,
    remaining: 0,
    activations: 0,
  };
}

export function canActivateAbility(
  ability: AbilityState,
): boolean {
  return (
    ability.charge >= QUANTUM_CONFIG.maxCharge &&
    ability.remaining <= 0
  );
}

export function tickAbility(
  current: AbilityState,
  dt: number,
  kills = 0,
): AbilityState {
  const remaining = Math.max(
    0,
    current.remaining - dt,
  );

  const charge =
    current.remaining > 0
      ? current.charge
      : Math.min(
          QUANTUM_CONFIG.maxCharge,
          current.charge +
            QUANTUM_CONFIG.chargePerSecond * dt +
            Math.max(0, kills) *
              QUANTUM_CONFIG.chargePerKill,
        );

  return {
    ...current,
    remaining,
    charge,
  };
}

export function activateAbility(
  current: AbilityState,
): AbilityState {
  if (!canActivateAbility(current)) {
    return current;
  }

  return {
    charge: 0,
    remaining: QUANTUM_CONFIG.duration,
    activations: current.activations + 1,
  };
}

export function getQuantumDamage(
  upgrades: UpgradeLevels,
): number {
  const stats = getUpgradeStats(upgrades);

  return Math.round(
    QUANTUM_CONFIG.baseDamage *
      stats.damageMultiplier,
  );
}

export function addAbilityCharge(
  current: AbilityState,
  amount: number,
): AbilityState {
  if (!Number.isFinite(amount)) {
    return current;
  }

  return {
    ...current,
    charge: Math.max(
      0,
      Math.min(
        QUANTUM_CONFIG.maxCharge,
        current.charge + amount,
      ),
    ),
  };
}
