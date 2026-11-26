import React from 'react';
import { SafeAreaView, ScrollView, View, Text, StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';

export default function App() {
  return (
    <SafeAreaView style={s.safe}>
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={s.page}>
        <Text style={s.kicker}>HEALTH • FITNESS • COMMUNITY</Text>
        <Text style={s.title}>PUNCHAKKARI</Text>
        <Text style={s.subtitle}>WALKERS ASSOCIATION</Text>
        <View style={s.hero}>
          <Text style={s.heroTitle}>Welcome, Walker!</Text>
          <Text style={s.light}>Your walking journey starts here.</Text>
          <Text style={s.steps}>0</Text>
          <Text style={s.light}>STEPS TODAY</Text>
        </View>
        <Text style={s.heading}>Your activities</Text>
        <View style={s.card}><Text style={s.cardTitle}>Daily walking</Text><Text style={s.body}>Step tracking will be connected after native Health permissions are configured.</Text></View>
        <View style={s.card}><Text style={s.cardTitle}>Monthly challenge</Text><Text style={s.body}>The association challenge and leaderboard will be connected to Firebase.</Text></View>
        <View style={s.card}><Text style={s.cardTitle}>Events & group walks</Text><Text style={s.body}>Event registration and member features will be added in later stages.</Text></View>
        <Text style={s.footer}>HEALTH FITNESS FIRST 💚</Text>
      </ScrollView>
    </SafeAreaView>
  );
}
const s = StyleSheet.create({
  safe:{flex:1,backgroundColor:'#F4F8F4'}, page:{padding:22,paddingTop:42},
  kicker:{color:'#388E3C',fontSize:11,fontWeight:'800',letterSpacing:2},
  title:{color:'#14532D',fontSize:30,fontWeight:'900',marginTop:12},
  subtitle:{color:'#2E7D32',fontSize:17,fontWeight:'700',letterSpacing:1},
  hero:{backgroundColor:'#1B5E20',borderRadius:22,padding:22,marginTop:26,alignItems:'center'},
  heroTitle:{color:'white',fontSize:21,fontWeight:'800'}, light:{color:'#E8F5E9',marginTop:6},
  steps:{color:'white',fontSize:52,fontWeight:'900',marginTop:18},
  heading:{color:'#173B22',fontSize:20,fontWeight:'800',marginTop:28,marginBottom:12},
  card:{backgroundColor:'white',borderRadius:16,padding:18,marginBottom:12,borderWidth:1,borderColor:'#DDEBDD'},
  cardTitle:{color:'#1B5E20',fontSize:16,fontWeight:'800'}, body:{color:'#536357',lineHeight:21,marginTop:7},
  footer:{textAlign:'center',color:'#388E3C',fontWeight:'900',letterSpacing:2,marginTop:24,marginBottom:20}
});
