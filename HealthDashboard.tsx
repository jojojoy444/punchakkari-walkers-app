import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import {
  connectHealthData,
  isHealthDataAvailable,
  readTodayFitness,
  DailyFitnessSummary,
} from './healthService';

type Props = { onBack: () => void };

export default function HealthDashboard({ onBack }: Props) {
  const [available, setAvailable] = useState(false);
  const [summary, setSummary] = useState<DailyFitnessSummary | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setAvailable(isHealthDataAvailable());
  }, []);

  const refresh = useCallback(async () => {
    setBusy(true);
    setError('');
    try {
      const result = await readTodayFitness();
      setSummary(result);
    } catch (e: any) {
      setError(e?.message || 'Could not read health data. Please connect permissions first.');
    } finally {
      setBusy(false);
    }
  }, []);

  const connect = async () => {
    setBusy(true);
    setError('');
    try {
      await connectHealthData();
      await refresh();
    } catch (e: any) {
      setError(e?.message || 'Health data connection failed.');
      setBusy(false);
    }
  };

  return (
    <ScrollView style={styles.wrap} contentContainerStyle={styles.content}>
      <TouchableOpacity onPress={onBack}><Text style={styles.back}>‹ Back to dashboard</Text></TouchableOpacity>
      <Text style={styles.title}>Daily Fitness</Text>
      <Text style={styles.subtitle}>Connect Apple Health or Health Connect to view steps, walking distance, heart rate, active calories and workout time.</Text>

      {!available && <View style={styles.notice}><Text style={styles.noticeText}>Health data is not available on this device. Android requires Health Connect; iPhone requires Apple Health support.</Text></View>}

      <TouchableOpacity disabled={!available || busy} onPress={connect} style={[styles.primary, (!available || busy) && styles.disabled]}>
        {busy ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryText}>Connect / Allow Health Data</Text>}
      </TouchableOpacity>
      <TouchableOpacity disabled={!available || busy} onPress={refresh} style={styles.secondary}>
        <Text style={styles.secondaryText}>Refresh today’s activity</Text>
      </TouchableOpacity>

      {error ? <View style={styles.notice}><Text style={styles.noticeText}>{error}</Text></View> : null}

      {summary && (
        <>
          <View style={styles.grid}>
            <View style={styles.metric}><Text style={styles.metricValue}>{summary.steps.toLocaleString()}</Text><Text style={styles.metricLabel}>Steps</Text></View>
            <View style={styles.metric}><Text style={styles.metricValue}>{(summary.distanceMeters / 1000).toFixed(2)} km</Text><Text style={styles.metricLabel}>Walking / Running Distance</Text></View>
            <View style={styles.metric}><Text style={styles.metricValue}>{summary.activeCalories} kcal</Text><Text style={styles.metricLabel}>Active Calories</Text></View>
            <View style={styles.metric}><Text style={styles.metricValue}>{summary.latestHeartRate === null ? '—' : `${summary.latestHeartRate} bpm`}</Text><Text style={styles.metricLabel}>Latest Heart Rate</Text></View>
            <View style={styles.metric}><Text style={styles.metricValue}>{summary.averageHeartRate === null ? '—' : `${summary.averageHeartRate} bpm`}</Text><Text style={styles.metricLabel}>Today’s Average Heart Rate</Text></View>
            <View style={styles.metric}><Text style={styles.metricValue}>{Math.floor(summary.activeMinutes / 60)}h {summary.activeMinutes % 60}m</Text><Text style={styles.metricLabel}>Recorded Workout Time</Text></View>
          </View>
          <Text style={styles.disclaimer}>Health-platform totals are supplied by the phone and its connected apps. Calorie and distance values may be estimates. Workout time includes recorded workouts only.</Text>
          <Text style={styles.section}>Today’s recorded workouts</Text>
          {summary.workouts.length === 0 ? <Text style={styles.empty}>No workouts recorded today.</Text> : summary.workouts.map((workout) => (
            <View key={workout.id} style={styles.workout}>
              <Text style={styles.workoutTitle}>{workout.activity}</Text>
              <Text style={styles.workoutText}>{workout.durationMinutes} min · {(workout.distanceMeters / 1000).toFixed(2)} km · {Math.round(workout.calories)} kcal</Text>
              <Text style={styles.workoutText}>{workout.startedAt.toLocaleTimeString()}</Text>
            </View>
          ))}
          <Text style={styles.synced}>Last refreshed: {summary.syncedAt.toLocaleTimeString()}</Text>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1 },
  content: { paddingBottom: 24 },
  back: { color: '#176B3A', fontWeight: '800', marginBottom: 16 },
  title: { color: '#173B22', fontSize: 24, fontWeight: '900', textAlign: 'center' },
  subtitle: { color: '#5D6B60', textAlign: 'center', lineHeight: 20, marginVertical: 10 },
  primary: { backgroundColor: '#176B3A', borderRadius: 12, padding: 14, alignItems: 'center', marginTop: 8 },
  primaryText: { color: '#fff', fontWeight: '800' },
  secondary: { borderWidth: 1, borderColor: '#176B3A', borderRadius: 12, padding: 13, alignItems: 'center', marginTop: 9 },
  secondaryText: { color: '#176B3A', fontWeight: '800' },
  disabled: { opacity: 0.5 },
  notice: { backgroundColor: '#FFF4E5', borderRadius: 10, padding: 12, marginTop: 10 },
  noticeText: { color: '#7A4B12', lineHeight: 19, fontSize: 12 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 9, marginTop: 18 },
  metric: { width: '48%', backgroundColor: '#F0F7F0', borderRadius: 13, padding: 14, minHeight: 92, justifyContent: 'center' },
  metricValue: { color: '#14532D', fontSize: 21, fontWeight: '900', textAlign: 'center' },
  metricLabel: { color: '#5D6B60', fontSize: 11, textAlign: 'center', marginTop: 5 },
  disclaimer: { color: '#78847A', fontSize: 11, lineHeight: 16, marginTop: 12 },
  section: { color: '#173B22', fontSize: 17, fontWeight: '900', marginTop: 20, marginBottom: 8 },
  empty: { color: '#78847A', fontSize: 13 },
  workout: { backgroundColor: '#F7FAF7', borderWidth: 1, borderColor: '#DCE9DD', borderRadius: 11, padding: 12, marginTop: 8 },
  workoutTitle: { color: '#176B3A', fontWeight: '900' },
  workoutText: { color: '#5D6B60', fontSize: 12, marginTop: 4 },
  synced: { color: '#78847A', fontSize: 10, marginTop: 14, textAlign: 'right' },
});
