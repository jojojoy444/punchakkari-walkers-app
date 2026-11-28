import * as HealthKit from '@appeeky/expo-healthkit';
import { Platform } from 'react-native';

export type DailyFitnessSummary = {
  steps: number;
  distanceMeters: number;
  activeCalories: number;
  activeMinutes: number;
  workouts: Array<{
    id: string;
    activity: string;
    startedAt: Date;
    durationMinutes: number;
    distanceMeters: number;
    calories: number;
  }>;
  syncedAt: Date;
};

const READ_TYPES = [
  HealthKit.QuantityType.stepCount,
  HealthKit.QuantityType.distanceWalkingRunning,
  HealthKit.QuantityType.activeEnergyBurned,
  HealthKit.QuantityType.heartRate,
  HealthKit.CategoryType.sleepAnalysis,
  HealthKit.QuantityType.bodyMass,
  HealthKit.QuantityType.height,
  HealthKit.WorkoutType.workout,
];

function startOfToday() {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  return date;
}

export function isHealthDataAvailable() {
  return HealthKit.isAvailable();
}

/** Ask the member to grant only the health data used by the fitness dashboard. */
export async function connectHealthData() {
  if (!HealthKit.isAvailable()) {
    throw new Error('Health Connect is not installed or HealthKit is unavailable on this device.');
  }

  const supported = HealthKit.getSupportedTypes();
  const requested = READ_TYPES.filter((type) => supported.includes(type));
  if (requested.length === 0) {
    throw new Error('This phone does not expose supported health data.');
  }

  const granted = await HealthKit.requestAuthorization({
    toRead: requested,
    includeBackgroundRead: true,
  });

  if (!granted) {
    throw new Error('Health data permission was not completed. Please check the phone health permissions.');
  }

  // HealthKit background observers are available on iOS; Health Connect
  // background reads are requested above where Android supports them.
  if (Platform.OS === 'ios') {
    await HealthKit.observe([
      HealthKit.QuantityType.stepCount,
      HealthKit.QuantityType.distanceWalkingRunning,
      HealthKit.QuantityType.activeEnergyBurned,
    ]);
    await Promise.all([
      HealthKit.enableBackgroundDelivery(HealthKit.QuantityType.stepCount, HealthKit.UpdateFrequency.hourly),
      HealthKit.enableBackgroundDelivery(HealthKit.QuantityType.distanceWalkingRunning, HealthKit.UpdateFrequency.hourly),
      HealthKit.enableBackgroundDelivery(HealthKit.QuantityType.activeEnergyBurned, HealthKit.UpdateFrequency.hourly),
    ]);
  }
  return true;
}

/** Read today's totals from the phone's health store. Values are platform-reported totals. */
export async function readTodayFitness(): Promise<DailyFitnessSummary> {
  if (!HealthKit.isAvailable()) {
    throw new Error('Health data is unavailable on this device.');
  }

  const from = startOfToday();
  const to = new Date();
  const [steps, distance, calories, workouts] = await Promise.all([
    HealthKit.queryStatistics({
      type: HealthKit.QuantityType.stepCount,
      unit: HealthKit.Unit.count,
      from,
      to,
      options: HealthKit.StatisticsOption.cumulativeSum,
    }),
    HealthKit.queryStatistics({
      type: HealthKit.QuantityType.distanceWalkingRunning,
      unit: HealthKit.Unit.meter,
      from,
      to,
      options: HealthKit.StatisticsOption.cumulativeSum,
    }),
    HealthKit.queryStatistics({
      type: HealthKit.QuantityType.activeEnergyBurned,
      unit: HealthKit.Unit.kilocalorie,
      from,
      to,
      options: HealthKit.StatisticsOption.cumulativeSum,
    }),
    HealthKit.queryWorkouts({ from, to, limit: 50, ascending: false }),
  ]);

  const workoutRows = workouts.map((workout) => ({
    id: workout.uuid,
    activity: String(workout.workoutActivityType),
    startedAt: workout.startDate,
    durationMinutes: Math.round(workout.duration / 60),
    distanceMeters: workout.totalDistance ?? 0,
    calories: workout.totalEnergyBurned ?? 0,
  }));

  return {
    steps: Math.round(steps?.sum ?? 0),
    distanceMeters: Math.round(distance?.sum ?? 0),
    activeCalories: Math.round(calories?.sum ?? 0),
    activeMinutes: Math.round(workoutRows.reduce((total, workout) => total + workout.durationMinutes, 0)),
    workouts: workoutRows,
    syncedAt: new Date(),
  };
}

export function subscribeToHealthUpdates(onUpdate: () => Promise<void> | void) {
  if (!HealthKit.isAvailable() || HealthKit.Platform?.OS !== 'ios') {
    return { remove: () => undefined };
  }
  return HealthKit.addUpdateListener(async () => {
    await onUpdate();
  });
}
