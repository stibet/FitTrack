import { useState, useEffect } from "react";
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, TextInput, Modal, Alert } from "react-native";
import { StatusBar } from "expo-status-bar";

type Exercise = { id: number; name: string; sets: number; reps: number; weight: number; completed?: boolean[] };
type Workout = { id: number; name: string; date: string; exercises: Exercise[]; completed?: boolean };

const EXERCISES = [
  { name: "Bench Press", cat: "Göğüs" }, { name: "Incline Press", cat: "Göğüs" }, { name: "Cable Fly", cat: "Göğüs" }, { name: "Push Up", cat: "Göğüs" },
  { name: "Squat", cat: "Bacak" }, { name: "Leg Press", cat: "Bacak" }, { name: "Leg Curl", cat: "Bacak" }, { name: "Leg Extension", cat: "Bacak" }, { name: "Calf Raise", cat: "Bacak" },
  { name: "Deadlift", cat: "Sırt" }, { name: "Lat Pulldown", cat: "Sırt" }, { name: "Barbell Row", cat: "Sırt" }, { name: "Pull Up", cat: "Sırt" },
  { name: "Shoulder Press", cat: "Omuz" }, { name: "Lateral Raise", cat: "Omuz" }, { name: "Face Pull", cat: "Omuz" },
  { name: "Bicep Curl", cat: "Kol" }, { name: "Hammer Curl", cat: "Kol" }, { name: "Tricep Pushdown", cat: "Kol" }, { name: "Skull Crusher", cat: "Kol" },
  { name: "Plank", cat: "Karın" }, { name: "Crunch", cat: "Karın" }, { name: "Leg Raise", cat: "Karın" },
];

const TEMPLATES = [
  { name: "Push Day", exercises: [{ name: "Bench Press", sets: 4, reps: 10, weight: 60 }, { name: "Incline Press", sets: 3, reps: 12, weight: 20 }, { name: "Shoulder Press", sets: 4, reps: 10, weight: 30 }, { name: "Lateral Raise", sets: 3, reps: 15, weight: 10 }, { name: "Tricep Pushdown", sets: 3, reps: 12, weight: 25 }] },
  { name: "Pull Day", exercises: [{ name: "Deadlift", sets: 4, reps: 8, weight: 80 }, { name: "Lat Pulldown", sets: 4, reps: 10, weight: 50 }, { name: "Barbell Row", sets: 4, reps: 10, weight: 50 }, { name: "Face Pull", sets: 3, reps: 15, weight: 20 }, { name: "Bicep Curl", sets: 3, reps: 12, weight: 12 }] },
  { name: "Leg Day", exercises: [{ name: "Squat", sets: 4, reps: 10, weight: 70 }, { name: "Leg Press", sets: 4, reps: 12, weight: 100 }, { name: "Leg Curl", sets: 3, reps: 12, weight: 30 }, { name: "Leg Extension", sets: 3, reps: 12, weight: 35 }, { name: "Calf Raise", sets: 4, reps: 15, weight: 40 }] },
  { name: "Full Body", exercises: [{ name: "Squat", sets: 3, reps: 10, weight: 60 }, { name: "Bench Press", sets: 3, reps: 10, weight: 50 }, { name: "Barbell Row", sets: 3, reps: 10, weight: 40 }, { name: "Shoulder Press", sets: 3, reps: 10, weight: 25 }] },
  { name: "Upper Body", exercises: [{ name: "Bench Press", sets: 4, reps: 10, weight: 60 }, { name: "Lat Pulldown", sets: 4, reps: 10, weight: 50 }, { name: "Shoulder Press", sets: 3, reps: 10, weight: 30 }, { name: "Bicep Curl", sets: 3, reps: 12, weight: 12 }, { name: "Tricep Pushdown", sets: 3, reps: 12, weight: 25 }] },
];

export default function App() {
  const [tab, setTab] = useState("home");
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [profile, setProfile] = useState({ name: "Kullanıcı", email: "kullanici@email.com" });
  const [measurements, setMeasurements] = useState({ weight: "", waist: "", chest: "", arm: "", leg: "" });
  const [goal, setGoal] = useState({ targetWeight: "", targetDate: "", notes: "" });

  const [timerMode, setTimerMode] = useState<"simple" | "interval">("simple");
  const [timer, setTimer] = useState(60);
  const [timerOn, setTimerOn] = useState(false);
  const [intervalWork, setIntervalWork] = useState(30);
  const [intervalRest, setIntervalRest] = useState(15);
  const [intervalRounds, setIntervalRounds] = useState(8);
  const [currentRound, setCurrentRound] = useState(1);
  const [isWorkPhase, setIsWorkPhase] = useState(true);

  const [modal, setModal] = useState("");
  const [selectedWorkout, setSelectedWorkout] = useState<Workout | null>(null);
  const [activeWorkout, setActiveWorkout] = useState<Workout | null>(null);

  const [workoutName, setWorkoutName] = useState("");
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [exName, setExName] = useState("");
  const [exSets, setExSets] = useState("3");
  const [exReps, setExReps] = useState("10");
  const [exWeight, setExWeight] = useState("0");
  const [searchEx, setSearchEx] = useState("");
  const [tempProfile, setTempProfile] = useState({ name: "", email: "" });
  const [tempMeasure, setTempMeasure] = useState({ weight: "", waist: "", chest: "", arm: "", leg: "" });
  const [tempGoal, setTempGoal] = useState({ targetWeight: "", targetDate: "", notes: "" });

  useEffect(() => {
    let i: any;
    if (timerOn && timer > 0) {
      i = setInterval(() => setTimer(t => t - 1), 1000);
    } else if (timerOn && timer === 0) {
      if (timerMode === "interval") {
        if (isWorkPhase) {
          setIsWorkPhase(false);
          setTimer(intervalRest);
        } else {
          if (currentRound < intervalRounds) {
            setCurrentRound(r => r + 1);
            setIsWorkPhase(true);
            setTimer(intervalWork);
          } else {
            setTimerOn(false);
            setCurrentRound(1);
            setIsWorkPhase(true);
            Alert.alert("Tebrikler!", "Interval tamamlandı!");
          }
        }
      } else {
        setTimerOn(false);
      }
    }
    return () => clearInterval(i);
  }, [timerOn, timer, timerMode, isWorkPhase, currentRound, intervalRounds, intervalWork, intervalRest]);

  const resetTimer = () => { setTimerOn(false); setTimer(timerMode === "simple" ? 60 : intervalWork); setCurrentRound(1); setIsWorkPhase(true); };
  const formatTime = (s: number) => Math.floor(s / 60) + ":" + (s % 60).toString().padStart(2, "0");

  const addEx = () => {
    if (exName.trim()) {
      setExercises([...exercises, { id: Date.now(), name: exName, sets: +exSets || 3, reps: +exReps || 10, weight: +exWeight || 0, completed: Array(+exSets || 3).fill(false) }]);
      setExName(""); setExSets("3"); setExReps("10"); setExWeight("0");
    }
  };

  const saveWorkout = () => {
    if (workoutName.trim() && exercises.length > 0) {
      setWorkouts([{ id: Date.now(), name: workoutName, date: new Date().toLocaleDateString("tr-TR"), exercises, completed: false }, ...workouts]);
      setWorkoutName(""); setExercises([]); setModal("");
    }
  };

const closeNewWorkout = () => {
  if (workoutName.trim() || exercises.length > 0) {
    Alert.alert(
      "Çıkmak istediğine emin misin?",
      "Kaydedilmemiş değişiklikler kaybolacak.",
      [
        { text: "İptal", style: "cancel" },
        { text: "Çık", style: "destructive", onPress: () => { setModal(""); setExercises([]); setWorkoutName(""); setExName(""); } }
      ]
    );
  } else {
    setModal("");
  }
};

  const useTemplate = (t: typeof TEMPLATES[0]) => {
    setWorkoutName(t.name);
    setExercises(t.exercises.map((e, i) => ({ ...e, id: Date.now() + i, completed: Array(e.sets).fill(false) })));
    setModal("new");
  };

  const selectExercise = (name: string) => { setExName(name); setModal("new"); };

  const toggleSet = (exId: number, idx: number) => {
    if (!activeWorkout) return;
    setActiveWorkout({ ...activeWorkout, exercises: activeWorkout.exercises.map(e => e.id === exId ? { ...e, completed: e.completed?.map((c, i) => i === idx ? !c : c) } : e) });
  };

  const finishWorkout = () => {
    if (!activeWorkout) return;
    setWorkouts(workouts.map(w => w.id === activeWorkout.id ? { ...activeWorkout, completed: true } : w));
    setActiveWorkout(null);
    Alert.alert("Tebrikler!", "Antrenman tamamlandı!");
  };

  const completedCount = workouts.filter(w => w.completed).length;
  const totalEx = workouts.reduce((a, w) => a + w.exercises.length, 0);

  if (activeWorkout) {
    return (
      <View style={s.container}>
        <StatusBar style="light" />
        <View style={s.header}><Text style={s.headerTitle}>{activeWorkout.name}</Text><TouchableOpacity onPress={() => setActiveWorkout(null)} hitSlop={{top:15,bottom:15,left:15,right:15}}><Text style={s.closeX}>✕</Text></TouchableOpacity></View>
        <ScrollView style={s.scroll} keyboardShouldPersistTaps="handled">
          {activeWorkout.exercises.map(ex => (
            <View key={ex.id} style={s.activeEx}>
              <Text style={s.activeExName}>{ex.name}</Text>
              <Text style={s.activeExInfo}>{ex.sets} set × {ex.reps} tekrar × {ex.weight} kg</Text>
              <View style={s.setsRow}>
                {Array(ex.sets).fill(0).map((_, i) => (
                  <TouchableOpacity key={i} style={[s.setCircle, ex.completed?.[i] && s.setDone]} onPress={() => toggleSet(ex.id, i)} activeOpacity={0.7}>
                    <Text style={s.setNum}>{ex.completed?.[i] ? "✓" : i + 1}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          ))}
        </ScrollView>
        <TouchableOpacity style={s.finishBtn} onPress={finishWorkout} activeOpacity={0.8}><Text style={s.finishBtnText}>Antrenmanı Bitir ✓</Text></TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={s.container}>
      <StatusBar style="light" />
      <ScrollView style={s.scroll} contentContainerStyle={s.scrollContent} keyboardShouldPersistTaps="handled">
        {tab === "home" && (
          <>
            <Text style={s.title}>FitTrack</Text>
            <Text style={s.subtitle}>Antrenmanlarım</Text>
            <TouchableOpacity style={s.primaryBtn} onPress={() => setModal("new")} activeOpacity={0.8}><Text style={s.btnText}>+ Yeni Antrenman</Text></TouchableOpacity>
            {workouts.length === 0 ? (
              <View style={s.empty}><Text style={s.emptyIcon}>🏋️</Text><Text style={s.emptyText}>Henüz antrenman yok</Text></View>
            ) : workouts.map(w => (
              <TouchableOpacity key={w.id} style={s.card} onPress={() => { setSelectedWorkout(w); setModal("detail"); }} activeOpacity={0.8}>
                <View style={s.cardRow}><Text style={s.cardTitle}>{w.completed ? "✓ " : ""}{w.name}</Text><Text style={s.cardDate}>{w.date}</Text></View>
                <Text style={s.cardInfo}>{w.exercises.length} egzersiz</Text>
              </TouchableOpacity>
            ))}
          </>
        )}

        {tab === "timer" && (
          <>
            <Text style={s.title}>Timer</Text>
            <View style={s.modeRow}>
              <TouchableOpacity style={[s.modeBtn, timerMode === "simple" && s.modeBtnActive]} onPress={() => { setTimerMode("simple"); resetTimer(); }} activeOpacity={0.7}><Text style={[s.modeBtnText, timerMode === "simple" && s.modeBtnTextActive]}>Basit</Text></TouchableOpacity>
              <TouchableOpacity style={[s.modeBtn, timerMode === "interval" && s.modeBtnActive]} onPress={() => { setTimerMode("interval"); resetTimer(); }} activeOpacity={0.7}><Text style={[s.modeBtnText, timerMode === "interval" && s.modeBtnTextActive]}>Interval</Text></TouchableOpacity>
            </View>
            {timerMode === "interval" && <View style={s.phaseInfo}><Text style={s.phaseText}>{isWorkPhase ? "💪 ÇALIŞ" : "😮‍💨 DİNLEN"}</Text><Text style={s.roundText}>Tur {currentRound}/{intervalRounds}</Text></View>}
            <View style={[s.timerCircle, timerMode === "interval" && (isWorkPhase ? s.workRing : s.restRing)]}><Text style={s.timerNum}>{formatTime(timer)}</Text></View>
            <View style={s.timerBtns}>
              <TouchableOpacity style={s.smallBtn} onPress={resetTimer} activeOpacity={0.7}><Text style={s.smallBtnText}>↺</Text></TouchableOpacity>
              <TouchableOpacity style={[s.playBtn, timerOn && s.pauseBtn]} onPress={() => setTimerOn(!timerOn)} activeOpacity={0.8}><Text style={s.playText}>{timerOn ? "⏸" : "▶"}</Text></TouchableOpacity>
            </View>
            {timerMode === "simple" ? (
              <View style={s.presets}>{[30, 60, 90, 120, 180].map(sec => <TouchableOpacity key={sec} style={s.presetBtn} onPress={() => { setTimer(sec); setTimerOn(false); }} activeOpacity={0.7}><Text style={s.presetText}>{sec}s</Text></TouchableOpacity>)}</View>
            ) : (
              <View style={s.intervalBox}>
                <View style={s.intervalRow}><Text style={s.intervalLabel}>Çalış (sn)</Text><View style={s.stepper}><TouchableOpacity style={s.stepBtn} onPress={() => setIntervalWork(Math.max(5, intervalWork - 5))} activeOpacity={0.7}><Text style={s.stepText}>-</Text></TouchableOpacity><Text style={s.stepVal}>{intervalWork}</Text><TouchableOpacity style={s.stepBtn} onPress={() => setIntervalWork(intervalWork + 5)} activeOpacity={0.7}><Text style={s.stepText}>+</Text></TouchableOpacity></View></View>
                <View style={s.intervalRow}><Text style={s.intervalLabel}>Dinlen (sn)</Text><View style={s.stepper}><TouchableOpacity style={s.stepBtn} onPress={() => setIntervalRest(Math.max(5, intervalRest - 5))} activeOpacity={0.7}><Text style={s.stepText}>-</Text></TouchableOpacity><Text style={s.stepVal}>{intervalRest}</Text><TouchableOpacity style={s.stepBtn} onPress={() => setIntervalRest(intervalRest + 5)} activeOpacity={0.7}><Text style={s.stepText}>+</Text></TouchableOpacity></View></View>
                <View style={s.intervalRow}><Text style={s.intervalLabel}>Tur Sayısı</Text><View style={s.stepper}><TouchableOpacity style={s.stepBtn} onPress={() => setIntervalRounds(Math.max(1, intervalRounds - 1))} activeOpacity={0.7}><Text style={s.stepText}>-</Text></TouchableOpacity><Text style={s.stepVal}>{intervalRounds}</Text><TouchableOpacity style={s.stepBtn} onPress={() => setIntervalRounds(intervalRounds + 1)} activeOpacity={0.7}><Text style={s.stepText}>+</Text></TouchableOpacity></View></View>
              </View>
            )}
          </>
        )}

        {tab === "measure" && (
          <>
            <View style={s.headerRow}><Text style={s.title}>Ölçülerim</Text><TouchableOpacity style={s.editBtn} onPress={() => { setTempMeasure({...measurements}); setModal("measure"); }} activeOpacity={0.7}><Text style={s.editBtnText}>✏️</Text></TouchableOpacity></View>
            {!measurements.weight ? (
              <View style={s.empty}><Text style={s.emptyIcon}>📏</Text><Text style={s.emptyText}>Henüz ölçü yok</Text><TouchableOpacity style={s.primaryBtn} onPress={() => { setTempMeasure({...measurements}); setModal("measure"); }} activeOpacity={0.8}><Text style={s.btnText}>+ Ölçü Ekle</Text></TouchableOpacity></View>
            ) : (
              <>
                <View style={s.card}><Text style={s.cardLabel}>Güncel Kilo</Text><Text style={s.bigNum}>{measurements.weight} kg</Text>{goal.targetWeight && <Text style={s.goalHint}>Hedef: {goal.targetWeight} kg</Text>}</View>
                <View style={s.grid}>
                  {measurements.waist ? <View style={s.gridItem}><Text style={s.gridIcon}>📏</Text><Text style={s.gridLabel}>Bel</Text><Text style={s.gridVal}>{measurements.waist} cm</Text></View> : null}
                  {measurements.chest ? <View style={s.gridItem}><Text style={s.gridIcon}>📐</Text><Text style={s.gridLabel}>Göğüs</Text><Text style={s.gridVal}>{measurements.chest} cm</Text></View> : null}
                  {measurements.arm ? <View style={s.gridItem}><Text style={s.gridIcon}>💪</Text><Text style={s.gridLabel}>Kol</Text><Text style={s.gridVal}>{measurements.arm} cm</Text></View> : null}
                  {measurements.leg ? <View style={s.gridItem}><Text style={s.gridIcon}>🦵</Text><Text style={s.gridLabel}>Bacak</Text><Text style={s.gridVal}>{measurements.leg} cm</Text></View> : null}
                </View>
                <TouchableOpacity style={s.goalBtn} onPress={() => { setTempGoal({...goal}); setModal("goal"); }} activeOpacity={0.8}><Text style={s.goalBtnText}>🎯 Hedef Belirle</Text></TouchableOpacity>
              </>
            )}
          </>
        )}

        {tab === "profile" && (
          <>
            <TouchableOpacity style={s.avatarWrap} onPress={() => { setTempProfile({...profile}); setModal("profile"); }} activeOpacity={0.8}>
              <View style={s.avatar}><Text style={s.avatarText}>👤</Text></View>
              <Text style={s.editHint}>Düzenle</Text>
            </TouchableOpacity>
            <Text style={s.profileName}>{profile.name}</Text>
            <Text style={s.profileEmail}>{profile.email}</Text>
            <View style={s.statsRow}>
              <View style={s.stat}><Text style={s.statNum}>{workouts.length}</Text><Text style={s.statLabel}>Antrenman</Text></View>
              <View style={s.stat}><Text style={s.statNum}>{completedCount}</Text><Text style={s.statLabel}>Tamamlanan</Text></View>
              <View style={s.stat}><Text style={s.statNum}>{totalEx}</Text><Text style={s.statLabel}>Egzersiz</Text></View>
            </View>
            <View style={s.achieveCard}>
              <Text style={s.achieveTitle}>🏆 Başarılar</Text>
              <View style={s.achieveRow}><Text style={s.achieveIcon}>{workouts.length >= 1 ? "✅" : "⬜"}</Text><Text style={s.achieveText}>İlk antrenman</Text></View>
              <View style={s.achieveRow}><Text style={s.achieveIcon}>{workouts.length >= 10 ? "✅" : "⬜"}</Text><Text style={s.achieveText}>10 antrenman</Text></View>
              <View style={s.achieveRow}><Text style={s.achieveIcon}>{completedCount >= 5 ? "✅" : "⬜"}</Text><Text style={s.achieveText}>5 tamamlanan</Text></View>
              <View style={s.achieveRow}><Text style={s.achieveIcon}>{measurements.weight ? "✅" : "⬜"}</Text><Text style={s.achieveText}>İlk ölçü</Text></View>
            </View>
            {goal.targetWeight && <View style={s.goalCard}><Text style={s.goalCardTitle}>🎯 Hedefin</Text><Text style={s.goalCardVal}>{goal.targetWeight} kg</Text>{goal.targetDate && <Text style={s.goalCardDate}>{goal.targetDate}</Text>}</View>}
          </>
        )}
      </ScrollView>

      <View style={s.tabBar}>
        <TouchableOpacity style={s.tabItem} onPress={() => setTab("home")} activeOpacity={0.7}><Text style={[s.tabIcon, tab === "home" && s.tabActive]}>🏠</Text><Text style={[s.tabLabel, tab === "home" && s.tabLabelActive]}>Ana Sayfa</Text></TouchableOpacity>
        <TouchableOpacity style={s.tabItem} onPress={() => setTab("timer")} activeOpacity={0.7}><Text style={[s.tabIcon, tab === "timer" && s.tabActive]}>⏱️</Text><Text style={[s.tabLabel, tab === "timer" && s.tabLabelActive]}>Timer</Text></TouchableOpacity>
        <TouchableOpacity style={s.tabItem} onPress={() => setTab("measure")} activeOpacity={0.7}><Text style={[s.tabIcon, tab === "measure" && s.tabActive]}>📏</Text><Text style={[s.tabLabel, tab === "measure" && s.tabLabelActive]}>Ölçüler</Text></TouchableOpacity>
        <TouchableOpacity style={s.tabItem} onPress={() => setTab("profile")} activeOpacity={0.7}><Text style={[s.tabIcon, tab === "profile" && s.tabActive]}>👤</Text><Text style={[s.tabLabel, tab === "profile" && s.tabLabelActive]}>Profil</Text></TouchableOpacity>
      </View>

      <Modal visible={modal !== ""} transparent animationType="slide">
        <View style={s.modalBg}>
          <View style={s.modal}>
            {/* NEW WORKOUT */}
            {modal === "new" && (<>
              <View style={s.modalHeader}><Text style={s.modalTitle}>Yeni Antrenman</Text><TouchableOpacity onPress={closeNewWorkout} hitSlop={{top:15,bottom:15,left:15,right:15}}><Text style={s.closeX}>✕</Text></TouchableOpacity></View>
              <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
                <TouchableOpacity style={s.templateOpenBtn} onPress={() => setModal("templates")} activeOpacity={0.8}><Text style={s.templateOpenText}>📋 Hazır Şablonlardan Seç</Text></TouchableOpacity>
                <Text style={s.label}>Antrenman Adı</Text>
                <TextInput style={s.input} value={workoutName} onChangeText={setWorkoutName} placeholder="Örn: Bacak Günü" placeholderTextColor="#666" />
                <Text style={s.label}>Egzersizler ({exercises.length})</Text>
                {exercises.map(e => (
                  <View key={e.id} style={s.exItem}>
                    <View style={{flex:1}}><Text style={s.exItemName}>{e.name}</Text><Text style={s.exItemDetail}>{e.sets} set × {e.reps} tekrar × {e.weight} kg</Text></View>
                    <TouchableOpacity onPress={() => setExercises(exercises.filter(x => x.id !== e.id))} hitSlop={{top:15,bottom:15,left:15,right:15}}><Text style={s.removeX}>✕</Text></TouchableOpacity>
                  </View>
                ))}
                <View style={s.addExBox}>
                  <TouchableOpacity style={s.libOpenBtn} onPress={() => setModal("library")} activeOpacity={0.8}><Text style={s.libOpenText}>📚 Kütüphaneden Seç</Text></TouchableOpacity>
                  <TextInput style={s.input} value={exName} onChangeText={setExName} placeholder="veya egzersiz adı yaz" placeholderTextColor="#666" />
                  <View style={s.exFormRow}>
                    <View style={s.exFormItem}><Text style={s.exFormLabel}>Set</Text><TextInput style={s.exFormInput} value={exSets} onChangeText={setExSets} keyboardType="numeric" /></View>
                    <View style={s.exFormItem}><Text style={s.exFormLabel}>Tekrar</Text><TextInput style={s.exFormInput} value={exReps} onChangeText={setExReps} keyboardType="numeric" /></View>
                    <View style={s.exFormItem}><Text style={s.exFormLabel}>Kg</Text><TextInput style={s.exFormInput} value={exWeight} onChangeText={setExWeight} keyboardType="numeric" /></View>
                  </View>
                  <TouchableOpacity style={s.addExBtn} onPress={addEx} activeOpacity={0.8}><Text style={s.addExBtnText}>+ Egzersiz Ekle</Text></TouchableOpacity>
                </View>
                <TouchableOpacity style={[s.saveBtn, (!workoutName || exercises.length === 0) && s.disabled]} onPress={saveWorkout} activeOpacity={0.8}><Text style={s.saveBtnText}>Antrenmanı Kaydet</Text></TouchableOpacity>
              </ScrollView>
            </>)}

            {/* TEMPLATES */}
            {modal === "templates" && (<>
              <View style={s.modalHeader}><Text style={s.modalTitle}>Hazır Şablonlar</Text><TouchableOpacity onPress={() => setModal("new")} hitSlop={{top:15,bottom:15,left:15,right:15}}><Text style={s.closeX}>←</Text></TouchableOpacity></View>
              <ScrollView keyboardShouldPersistTaps="handled">
                {TEMPLATES.map((t, i) => (
                  <TouchableOpacity key={i} style={s.templateItem} onPress={() => useTemplate(t)} activeOpacity={0.8}>
                    <Text style={s.templateName}>{t.name}</Text>
                    <Text style={s.templateInfo}>{t.exercises.length} egzersiz</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </>)}

            {/* LIBRARY */}
            {modal === "library" && (<>
              <View style={s.modalHeader}><Text style={s.modalTitle}>Egzersiz Kütüphanesi</Text><TouchableOpacity onPress={() => setModal("new")} hitSlop={{top:15,bottom:15,left:15,right:15}}><Text style={s.closeX}>←</Text></TouchableOpacity></View>
              <TextInput style={s.searchInput} value={searchEx} onChangeText={setSearchEx} placeholder="Ara..." placeholderTextColor="#666" />
              <ScrollView keyboardShouldPersistTaps="handled">
                {EXERCISES.filter(e => e.name.toLowerCase().includes(searchEx.toLowerCase()) || e.cat.toLowerCase().includes(searchEx.toLowerCase())).map((e, i) => (
                  <TouchableOpacity key={i} style={s.libItem} onPress={() => selectExercise(e.name)} activeOpacity={0.8}>
                    <Text style={s.libItemName}>{e.name}</Text>
                    <Text style={s.libItemCat}>{e.cat}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </>)}

            {/* DETAIL */}
            {modal === "detail" && selectedWorkout && (<>
              <View style={s.modalHeader}><Text style={s.modalTitle}>{selectedWorkout.name}</Text><TouchableOpacity onPress={() => setModal("")} hitSlop={{top:15,bottom:15,left:15,right:15}}><Text style={s.closeX}>✕</Text></TouchableOpacity></View>
              <Text style={s.detailDate}>{selectedWorkout.date}</Text>
              <ScrollView keyboardShouldPersistTaps="handled" style={{maxHeight: 250}}>
                {selectedWorkout.exercises.map(e => (
                  <View key={e.id} style={s.detailEx}><Text style={s.detailExName}>{e.name}</Text><Text style={s.detailExInfo}>{e.sets} set × {e.reps} tekrar × {e.weight} kg</Text></View>
                ))}
              </ScrollView>
              <View style={s.detailBtns}>
                <TouchableOpacity style={s.startBtn} onPress={() => { setActiveWorkout(selectedWorkout); setModal(""); }} activeOpacity={0.8}><Text style={s.startBtnText}>▶ Başla</Text></TouchableOpacity>
                <TouchableOpacity style={s.delBtn} onPress={() => { setWorkouts(workouts.filter(w => w.id !== selectedWorkout.id)); setModal(""); }} activeOpacity={0.8}><Text style={s.delBtnText}>🗑️</Text></TouchableOpacity>
              </View>
            </>)}

            {/* MEASURE */}
            {modal === "measure" && (<>
              <View style={s.modalHeader}><Text style={s.modalTitle}>Ölçüler</Text><TouchableOpacity onPress={() => setModal("")} hitSlop={{top:15,bottom:15,left:15,right:15}}><Text style={s.closeX}>✕</Text></TouchableOpacity></View>
              <ScrollView keyboardShouldPersistTaps="handled">
                <Text style={s.label}>Kilo (kg)</Text><TextInput style={s.input} value={tempMeasure.weight} onChangeText={v => setTempMeasure({...tempMeasure, weight: v})} placeholder="78" placeholderTextColor="#666" keyboardType="numeric" />
                <Text style={s.label}>Bel (cm)</Text><TextInput style={s.input} value={tempMeasure.waist} onChangeText={v => setTempMeasure({...tempMeasure, waist: v})} placeholder="84" placeholderTextColor="#666" keyboardType="numeric" />
                <Text style={s.label}>Göğüs (cm)</Text><TextInput style={s.input} value={tempMeasure.chest} onChangeText={v => setTempMeasure({...tempMeasure, chest: v})} placeholder="102" placeholderTextColor="#666" keyboardType="numeric" />
                <Text style={s.label}>Kol (cm)</Text><TextInput style={s.input} value={tempMeasure.arm} onChangeText={v => setTempMeasure({...tempMeasure, arm: v})} placeholder="38" placeholderTextColor="#666" keyboardType="numeric" />
                <Text style={s.label}>Bacak (cm)</Text><TextInput style={s.input} value={tempMeasure.leg} onChangeText={v => setTempMeasure({...tempMeasure, leg: v})} placeholder="58" placeholderTextColor="#666" keyboardType="numeric" />
                <TouchableOpacity style={s.saveBtn} onPress={() => { setMeasurements({...tempMeasure}); setModal(""); }} activeOpacity={0.8}><Text style={s.saveBtnText}>Kaydet</Text></TouchableOpacity>
              </ScrollView>
            </>)}

            {/* GOAL */}
            {modal === "goal" && (<>
              <View style={s.modalHeader}><Text style={s.modalTitle}>Hedef Belirle</Text><TouchableOpacity onPress={() => setModal("")} hitSlop={{top:15,bottom:15,left:15,right:15}}><Text style={s.closeX}>✕</Text></TouchableOpacity></View>
              <ScrollView keyboardShouldPersistTaps="handled">
                <Text style={s.label}>Hedef Kilo (kg)</Text><TextInput style={s.input} value={tempGoal.targetWeight} onChangeText={v => setTempGoal({...tempGoal, targetWeight: v})} placeholder="75" placeholderTextColor="#666" keyboardType="numeric" />
                <Text style={s.label}>Hedef Tarih</Text><TextInput style={s.input} value={tempGoal.targetDate} onChangeText={v => setTempGoal({...tempGoal, targetDate: v})} placeholder="01.06.2025" placeholderTextColor="#666" />
                <Text style={s.label}>Notlar</Text><TextInput style={[s.input, {height: 80}]} value={tempGoal.notes} onChangeText={v => setTempGoal({...tempGoal, notes: v})} placeholder="Motivasyon..." placeholderTextColor="#666" multiline />
                <TouchableOpacity style={s.saveBtn} onPress={() => { setGoal({...tempGoal}); setModal(""); }} activeOpacity={0.8}><Text style={s.saveBtnText}>Kaydet</Text></TouchableOpacity>
              </ScrollView>
            </>)}

            {/* PROFILE */}
            {modal === "profile" && (<>
              <View style={s.modalHeader}><Text style={s.modalTitle}>Profil Düzenle</Text><TouchableOpacity onPress={() => setModal("")} hitSlop={{top:15,bottom:15,left:15,right:15}}><Text style={s.closeX}>✕</Text></TouchableOpacity></View>
              <ScrollView keyboardShouldPersistTaps="handled">
                <Text style={s.label}>İsim</Text><TextInput style={s.input} value={tempProfile.name} onChangeText={v => setTempProfile({...tempProfile, name: v})} placeholder="İsmin" placeholderTextColor="#666" />
                <Text style={s.label}>Email</Text><TextInput style={s.input} value={tempProfile.email} onChangeText={v => setTempProfile({...tempProfile, email: v})} placeholder="email@example.com" placeholderTextColor="#666" keyboardType="email-address" />
                <TouchableOpacity style={s.saveBtn} onPress={() => { setProfile({...tempProfile}); setModal(""); }} activeOpacity={0.8}><Text style={s.saveBtnText}>Kaydet</Text></TouchableOpacity>
              </ScrollView>
            </>)}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0F0F0F" },
  scroll: { flex: 1, paddingTop: 60, paddingHorizontal: 20 },
  scrollContent: { paddingBottom: 100 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 20, paddingTop: 60, paddingBottom: 16, borderBottomWidth: 1, borderBottomColor: "#333" },
  headerTitle: { color: "#FFF", fontSize: 22, fontWeight: "700" },
  headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 20 },
  title: { fontSize: 32, fontWeight: "700", color: "#FFF", marginBottom: 8 },
  subtitle: { fontSize: 16, color: "#9CA3AF", marginBottom: 20 },
  primaryBtn: { backgroundColor: "#6366F1", padding: 14, borderRadius: 12, alignItems: "center", marginBottom: 20 },
  btnText: { color: "#FFF", fontSize: 16, fontWeight: "600" },
  empty: { alignItems: "center", marginTop: 60 },
  emptyIcon: { fontSize: 64, marginBottom: 16 },
  emptyText: { color: "#9CA3AF", fontSize: 16, marginBottom: 20 },
  card: { backgroundColor: "#1A1A1A", borderRadius: 12, padding: 16, marginBottom: 12 },
  cardRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 6 },
  cardTitle: { color: "#FFF", fontSize: 18, fontWeight: "600" },
  cardDate: { color: "#9CA3AF", fontSize: 14 },
  cardInfo: { color: "#6366F1", fontSize: 14 },
  cardLabel: { color: "#9CA3AF", fontSize: 14 },
  bigNum: { color: "#FFF", fontSize: 40, fontWeight: "700" },
  goalHint: { color: "#6366F1", fontSize: 14, marginTop: 8 },
  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" },
  gridItem: { width: "48%", backgroundColor: "#1A1A1A", borderRadius: 12, padding: 16, marginBottom: 12, alignItems: "center" },
  gridIcon: { fontSize: 24, marginBottom: 8 },
  gridLabel: { color: "#9CA3AF", fontSize: 14 },
  gridVal: { color: "#FFF", fontSize: 20, fontWeight: "600" },
  goalBtn: { backgroundColor: "#1A1A1A", borderRadius: 12, padding: 16, alignItems: "center" },
  goalBtnText: { color: "#6366F1", fontSize: 16, fontWeight: "600" },
  editBtn: { backgroundColor: "#1A1A1A", padding: 10, borderRadius: 8 },
  editBtnText: { fontSize: 18 },
  modeRow: { flexDirection: "row", justifyContent: "center", marginBottom: 24 },
  modeBtn: { paddingHorizontal: 24, paddingVertical: 10, borderRadius: 20, backgroundColor: "#1A1A1A", marginHorizontal: 8 },
  modeBtnActive: { backgroundColor: "#6366F1" },
  modeBtnText: { color: "#9CA3AF", fontSize: 14 },
  modeBtnTextActive: { color: "#FFF" },
  phaseInfo: { alignItems: "center", marginBottom: 16 },
  phaseText: { fontSize: 24, fontWeight: "700", color: "#FFF" },
  roundText: { fontSize: 16, color: "#9CA3AF", marginTop: 4 },
  timerCircle: { width: 200, height: 200, borderRadius: 100, borderWidth: 8, borderColor: "#6366F1", justifyContent: "center", alignItems: "center", alignSelf: "center", marginBottom: 24 },
  workRing: { borderColor: "#10B981" },
  restRing: { borderColor: "#F59E0B" },
  timerNum: { color: "#FFF", fontSize: 48, fontWeight: "300" },
  timerBtns: { flexDirection: "row", justifyContent: "center", alignItems: "center", marginBottom: 24 },
  smallBtn: { width: 50, height: 50, borderRadius: 25, backgroundColor: "#1A1A1A", justifyContent: "center", alignItems: "center", marginRight: 20 },
  smallBtnText: { color: "#9CA3AF", fontSize: 22 },
  playBtn: { width: 70, height: 70, borderRadius: 35, backgroundColor: "#6366F1", justifyContent: "center", alignItems: "center" },
  pauseBtn: { backgroundColor: "#10B981" },
  playText: { color: "#FFF", fontSize: 28 },
  presets: { flexDirection: "row", justifyContent: "center", flexWrap: "wrap" },
  presetBtn: { backgroundColor: "#1A1A1A", paddingHorizontal: 16, paddingVertical: 10, borderRadius: 8, margin: 4 },
  presetText: { color: "#FFF", fontSize: 14 },
  intervalBox: { backgroundColor: "#1A1A1A", borderRadius: 12, padding: 16 },
  intervalRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
  intervalLabel: { color: "#FFF", fontSize: 14 },
  stepper: { flexDirection: "row", alignItems: "center" },
  stepBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: "#333", justifyContent: "center", alignItems: "center" },
  stepText: { color: "#FFF", fontSize: 18 },
  stepVal: { color: "#FFF", fontSize: 16, fontWeight: "600", marginHorizontal: 16, minWidth: 40, textAlign: "center" },
  avatarWrap: { alignItems: "center", marginBottom: 8 },
  avatar: { width: 80, height: 80, borderRadius: 40, backgroundColor: "#1A1A1A", justifyContent: "center", alignItems: "center" },
  avatarText: { fontSize: 40 },
  editHint: { color: "#6366F1", fontSize: 12, marginTop: 4 },
  profileName: { fontSize: 24, fontWeight: "700", color: "#FFF", textAlign: "center" },
  profileEmail: { fontSize: 14, color: "#9CA3AF", textAlign: "center", marginBottom: 24 },
  statsRow: { flexDirection: "row", justifyContent: "space-around", backgroundColor: "#1A1A1A", borderRadius: 16, padding: 20, marginBottom: 16 },
  stat: { alignItems: "center" },
  statNum: { color: "#FFF", fontSize: 26, fontWeight: "700" },
  statLabel: { color: "#9CA3AF", fontSize: 12 },
  achieveCard: { backgroundColor: "#1A1A1A", borderRadius: 16, padding: 20, marginBottom: 16 },
  achieveTitle: { fontSize: 18, fontWeight: "600", color: "#FFF", marginBottom: 16 },
  achieveRow: { flexDirection: "row", alignItems: "center", marginBottom: 10 },
  achieveIcon: { fontSize: 16 },
  achieveText: { color: "#FFF", fontSize: 14, marginLeft: 10 },
  goalCard: { backgroundColor: "#1A1A1A", borderRadius: 16, padding: 20 },
  goalCardTitle: { color: "#9CA3AF", fontSize: 14, marginBottom: 8 },
  goalCardVal: { color: "#6366F1", fontSize: 32, fontWeight: "700" },
  goalCardDate: { color: "#9CA3AF", fontSize: 14, marginTop: 8 },
  tabBar: { position: "absolute", bottom: 0, left: 0, right: 0, flexDirection: "row", backgroundColor: "#1A1A1A", borderTopWidth: 1, borderTopColor: "#333", paddingBottom: 28, paddingTop: 10 },
  tabItem: { flex: 1, alignItems: "center" },
  tabIcon: { fontSize: 22, opacity: 0.5 },
  tabActive: { opacity: 1 },
  tabLabel: { fontSize: 10, color: "#9CA3AF", marginTop: 4 },
  tabLabelActive: { color: "#6366F1" },
  modalBg: { flex: 1, backgroundColor: "rgba(0,0,0,0.9)", justifyContent: "center", padding: 20 },
  modal: { backgroundColor: "#1A1A1A", borderRadius: 16, padding: 20, maxHeight: "85%" },
  modalHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 20 },
  modalTitle: { color: "#FFF", fontSize: 22, fontWeight: "700" },
  closeX: { color: "#9CA3AF", fontSize: 24 },
  label: { color: "#9CA3AF", fontSize: 14, marginBottom: 6, marginTop: 10 },
  input: { backgroundColor: "#0F0F0F", borderRadius: 10, padding: 14, color: "#FFF", fontSize: 16, marginBottom: 10 },
  searchInput: { backgroundColor: "#0F0F0F", borderRadius: 10, padding: 12, color: "#FFF", fontSize: 14, marginBottom: 12 },
  templateOpenBtn: { backgroundColor: "#6366F1", borderRadius: 10, padding: 14, alignItems: "center", marginBottom: 16 },
  templateOpenText: { color: "#FFF", fontSize: 15, fontWeight: "600" },
  templateItem: { backgroundColor: "#0F0F0F", borderRadius: 10, padding: 14, marginBottom: 8 },
  templateName: { color: "#FFF", fontSize: 16, fontWeight: "600" },
  templateInfo: { color: "#6366F1", fontSize: 13, marginTop: 4 },
  exItem: { flexDirection: "row", backgroundColor: "#0F0F0F", borderRadius: 10, padding: 12, marginBottom: 8, alignItems: "center" },
  exItemName: { color: "#FFF", fontSize: 15, fontWeight: "600" },
  exItemDetail: { color: "#6366F1", fontSize: 13, marginTop: 2 },
  removeX: { color: "#EF4444", fontSize: 18 },
  addExBox: { backgroundColor: "#0F0F0F", borderRadius: 12, padding: 14, marginTop: 10 },
  libOpenBtn: { backgroundColor: "#333", borderRadius: 8, padding: 12, alignItems: "center", marginBottom: 12 },
  libOpenText: { color: "#FFF", fontSize: 14 },
  exFormRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 10 },
  exFormItem: { width: "30%" },
  exFormLabel: { color: "#9CA3AF", fontSize: 12, marginBottom: 4 },
  exFormInput: { backgroundColor: "#1A1A1A", borderRadius: 8, padding: 10, color: "#FFF", fontSize: 14, textAlign: "center" },
  addExBtn: { backgroundColor: "#6366F1", borderRadius: 8, padding: 12 },
  addExBtnText: { color: "#FFF", textAlign: "center", fontWeight: "600" },
  libItem: { backgroundColor: "#0F0F0F", borderRadius: 8, padding: 12, marginBottom: 6, flexDirection: "row", justifyContent: "space-between" },
  libItemName: { color: "#FFF", fontSize: 14 },
  libItemCat: { color: "#6366F1", fontSize: 12 },
  saveBtn: { backgroundColor: "#6366F1", borderRadius: 10, padding: 14, alignItems: "center", marginTop: 10, marginBottom: 20 },
  saveBtnText: { color: "#FFF", fontSize: 16, fontWeight: "600" },
  disabled: { opacity: 0.5 },
  detailDate: { color: "#9CA3AF", textAlign: "center", marginBottom: 16 },
  detailEx: { backgroundColor: "#0F0F0F", borderRadius: 10, padding: 12, marginBottom: 8 },
  detailExName: { color: "#FFF", fontSize: 15, fontWeight: "600" },
  detailExInfo: { color: "#6366F1", fontSize: 13, marginTop: 4 },
  detailBtns: { flexDirection: "row", marginTop: 16 },
  startBtn: { flex: 1, backgroundColor: "#10B981", padding: 14, borderRadius: 10, alignItems: "center", marginRight: 10 },
  startBtnText: { color: "#FFF", fontSize: 16, fontWeight: "600" },
  delBtn: { backgroundColor: "#EF4444", padding: 14, borderRadius: 10, alignItems: "center", paddingHorizontal: 20 },
  delBtnText: { fontSize: 18 },
  activeEx: { backgroundColor: "#1A1A1A", borderRadius: 12, padding: 16, marginBottom: 12 },
  activeExName: { color: "#FFF", fontSize: 18, fontWeight: "600" },
  activeExInfo: { color: "#9CA3AF", fontSize: 14, marginVertical: 8 },
  setsRow: { flexDirection: "row", flexWrap: "wrap" },
  setCircle: { width: 44, height: 44, borderRadius: 22, backgroundColor: "#333", justifyContent: "center", alignItems: "center", marginRight: 10, marginBottom: 8 },
  setDone: { backgroundColor: "#10B981" },
  setNum: { color: "#FFF", fontSize: 16, fontWeight: "600" },
  finishBtn: { backgroundColor: "#10B981", margin: 20, marginBottom: 40, padding: 16, borderRadius: 12, alignItems: "center" },
  finishBtnText: { color: "#FFF", fontSize: 18, fontWeight: "700" },
});