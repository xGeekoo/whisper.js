type IAction = 'joinCanal';

class CooldownManager {
  private static attempts = {
    joinCanal: [
      new Map<string, number>(),
      { maxAttempts: 4, decAttemptsMs: 300_000 }
    ]
  } as const;
  private static cooldowns = {
    joinCanal: [new Map<string, number>(), { cooldownMs: 3_600_000 }]
  } as const;

  static increment(userId: string, action: IAction) {
    const maxAttempts = this.attempts[action][1].maxAttempts;
    const decAttemptsMs = this.attempts[action][1].decAttemptsMs;
    const actionMap = this.attempts[action][0];
    const curAttempts = actionMap.get(userId) ?? 0;

    if (curAttempts + 1 === maxAttempts) {
      this.addCooldown(userId, action);
      this.deleteAttempts(userId, action);
    } else {
      actionMap.set(userId, curAttempts + 1);
      setTimeout(() => this.decrement(userId, action), decAttemptsMs);
    }
  }

  private static decrement(userId: string, action: IAction) {
    const actionMap = this.attempts[action][0];
    const curAttempts = actionMap.get(userId);
    if (!curAttempts) return;

    if (curAttempts === 1) {
      this.deleteAttempts(userId, action);
    } else {
      actionMap.set(userId, curAttempts - 1);
    }
  }

  private static deleteAttempts(userId: string, action: IAction) {
    const actionMap = this.attempts[action][0];
    actionMap.delete(userId);
  }

  private static addCooldown(userId: string, action: IAction) {
    const cooldownMs = this.cooldowns[action][1].cooldownMs;
    const cooldownMap = this.cooldowns[action][0];
    cooldownMap.set(userId, Date.now() + cooldownMs);
    setTimeout(() => this.removeCooldown(userId, action), cooldownMs);
  }

  private static removeCooldown(userId: string, action: IAction) {
    const cooldownMap = this.cooldowns[action][0];
    cooldownMap.delete(userId);
  }

  static hasCooldown(userId: string, action: IAction) {
    const cooldownMap = this.cooldowns[action][0];
    const cooldown = cooldownMap.get(userId);
    return cooldown ? cooldown : null;
  }

  static getAttempts(userId: string, action: IAction) {
    return this.attempts[action][0].get(userId);
  }

  static getMaxAttempts(action: IAction) {
    return this.attempts[action][1].maxAttempts;
  }
}

export default CooldownManager;
