import AsyncStorage from "@react-native-async-storage/async-storage";
import { StatusBar } from "expo-status-bar";
import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Image,
  Modal,
  Pressable,
  SafeAreaView,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  View
} from "react-native";

const MONTHS = ["May 2026", "Jun 2026", "Jul 2026", "Aug 2026", "Sep 2026", "Oct 2026", "Nov 2026", "Dec 2026", "Jan 2027", "Feb 2027", "Mar 2027", "Apr 2027"];
const SECTIONS = ["Income", "Housing", "Transportation", "Food", "Insurance", "Personal", "Entertainment", "Savings", "Business", "Credit Cards"];
const CATEGORIES = {
  Income: ["Main Job", "Side Income", "Other Income"],
  Housing: ["Rent / Mortgage", "Electric", "Gas", "Water / Trash", "Internet"],
  Transportation: ["Truck Payment", "Gas / Fuel", "Insurance", "Maintenance"],
  Food: ["Groceries", "Restaurants / Fast Food"],
  Insurance: ["Life Insurance", "Health Insurance"],
  Personal: ["Phone", "Clothing", "Haircuts"],
  Entertainment: ["Streaming", "Fun Money"],
  Savings: ["Emergency Fund", "Investments"],
  Business: ["Marketing", "Leads", "Software"],
  "Credit Cards": ["Capital One Platinum", "Capital One T-Mobile", "Mission Lane", "Imagine", "Verve", "Merrick", "BrightWay One Main", "Aspire", "Destiny", "Premier Bank", "SchoolsFirst", "Credit Card 12", "Credit Card 13", "Credit Card 14", "Credit Card 15"]
};
const DUE_DATES = ["No date", "1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th", "9th", "10th", "11th", "12th", "13th", "14th", "15th", "16th", "17th", "18th", "19th", "20th", "21st", "22nd", "23rd", "24th", "25th", "26th", "27th", "28th", "29th", "30th", "31st"];
const STORAGE_KEY = "budgetflow-native-v2";

const budgetSeeds = [
  ["Income", "Main Job", [0, 2641, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]],
  ["Income", "Side Income", [0, 1100, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]],
  ["Income", "Other Income", Array(12).fill(0)],
  ["Housing", "Rent / Mortgage", [0, 800, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]],
  ["Housing", "Electric", [0, 185, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]],
  ["Housing", "Gas", Array(12).fill(0)],
  ["Housing", "Water / Trash", Array(12).fill(0)],
  ["Housing", "Internet", [0, 100, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]],
  ["Transportation", "Gas / Fuel", [0, 400, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]],
  ["Transportation", "Insurance", [139.61, 140.83, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]],
  ["Food", "Groceries", [0, 150, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]],
  ["Food", "Restaurants / Fast Food", [0, 150, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]],
  ["Insurance", "Life Insurance", [0, 200, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]],
  ["Personal", "Phone", [0, 250, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]],
  ["Personal", "Haircuts", [0, 40, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]],
  ["Entertainment", "Fun Money", [0, 300, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]],
  ["Savings", "Emergency Fund", [0, 300, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]],
  ["Business", "Marketing", [0, 200, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]],
  ["Business", "Software", [0, 100, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]],
  ...CATEGORIES["Credit Cards"].map((name, index) => ["Credit Cards", name, [0, [50, 29, 25, 25, 45, 35, 25, 44, 46, 30, 25, 0, 0, 0, 0][index], 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]])
];
const cardSeeds = [
  ["Capital One Platinum", 746.39, 28.99, "5th", 50],
  ["Capital One T-Mobile", 455.66, 28.99, "9th", 29],
  ["Mission Lane", 244.22, 33.24, "1st", 25],
  ["Imagine", 617.13, 36, "4th", 25],
  ["Verve", 399.23, 35.9, "8th", 45],
  ["Merrick", 456.5, 29.2, "16th", 35],
  ["BrightWay One Main", 282.14, 0, "25th", 25],
  ["Aspire", 654.39, 36, "4th", 44],
  ["Destiny", 972.22, 35.9, "2nd", 46],
  ["Premier Bank", 30, 0, "", 0],
  ["SchoolsFirst", 451.25, 0, "23rd", 25]
];

function starter() {
  return {
    planName: "12 Month Budget Master",
    rows: budgetSeeds.map((row, index) => ({ id: `row-${index}`, section: row[0], category: row[1], amounts: row[2], notes: "" })),
    cards: cardSeeds.map((card, index) => ({ id: `card-${index}`, name: card[0], balance: card[1], rate: card[2], due: card[3], payment: card[4], notes: "" }))
  };
}

function money(value) {
  return (Number(value) || 0).toLocaleString("en-US", { style: "currency", currency: "USD" });
}

function toNumber(value) {
  const parsed = Number.parseFloat(String(value || "").replace(/[^0-9.-]/g, ""));
  return Number.isFinite(parsed) ? parsed : 0;
}

function totals(rows, month) {
  return rows.reduce((acc, row) => {
    const amount = Number(row.amounts[month]) || 0;
    if (row.section === "Income") acc.income += amount;
    else {
      acc.expense += amount;
      if (row.section === "Credit Cards") acc.cards += amount;
    }
    return acc;
  }, { income: 0, expense: 0, cards: 0 });
}

function PickerField({ label, value, options, onChange }) {
  const [open, setOpen] = useState(false);
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <Pressable style={styles.picker} onPress={() => setOpen(true)}>
        <Text style={styles.pickerText}>{value || "Select"}</Text>
        <Text style={styles.chevron}>v</Text>
      </Pressable>
      <Modal visible={open} transparent animationType="slide" onRequestClose={() => setOpen(false)}>
        <View style={styles.shade}>
          <View style={styles.sheet}>
            <View style={styles.sheetHead}>
              <Text style={styles.sheetTitle}>{label}</Text>
              <Pressable style={styles.done} onPress={() => setOpen(false)}><Text style={styles.doneText}>Done</Text></Pressable>
            </View>
            <ScrollView>
              {options.map((option) => (
                <Pressable key={option} style={[styles.option, option === value && styles.optionActive]} onPress={() => { onChange(option === "No date" ? "" : option); setOpen(false); }}>
                  <Text style={[styles.optionText, option === value && styles.optionTextActive]}>{option}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

function InputField({ label, value, onChangeText, numeric, multiline }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        value={String(value ?? "")}
        onChangeText={onChangeText}
        keyboardType={numeric ? "decimal-pad" : "default"}
        multiline={multiline}
        placeholderTextColor="#91A0B7"
        style={[styles.input, multiline && styles.textArea]}
      />
    </View>
  );
}

export default function App() {
  const [data, setData] = useState(starter());
  const [loaded, setLoaded] = useState(false);
  const [screen, setScreen] = useState("Overview");
  const [month, setMonth] = useState(1);
  const [budgetSearch, setBudgetSearch] = useState("");
  const [cardSearch, setCardSearch] = useState("");

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((saved) => {
      if (saved) setData(JSON.parse(saved));
      setLoaded(true);
    });
  }, []);
  useEffect(() => {
    if (loaded) AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [data, loaded]);

  const monthTotals = useMemo(() => totals(data.rows, month), [data.rows, month]);
  const annualLeft = useMemo(() => MONTHS.reduce((sum, _m, i) => {
    const t = totals(data.rows, i);
    return sum + t.income - t.expense;
  }, 0), [data.rows]);

  const visibleRows = data.rows.filter((row) => `${row.section} ${row.category} ${row.notes}`.toLowerCase().includes(budgetSearch.toLowerCase()));
  const visibleCards = data.cards
    .filter((card) => `${card.name} ${card.due} ${card.notes}`.toLowerCase().includes(cardSearch.toLowerCase()))
    .sort((a, b) => (Number(b.rate) || 0) - (Number(a.rate) || 0));

  const updateRow = (id, patch) => setData((current) => ({ ...current, rows: current.rows.map((row) => row.id === id ? { ...row, ...patch } : row) }));
  const updateCard = (id, patch) => setData((current) => ({ ...current, cards: current.cards.map((card) => card.id === id ? { ...card, ...patch } : card) }));
  const updateAmount = (id, amount) => setData((current) => ({
    ...current,
    rows: current.rows.map((row) => {
      if (row.id !== id) return row;
      const amounts = [...row.amounts];
      amounts[month] = toNumber(amount);
      return { ...row, amounts };
    })
  }));

  const sectionTotals = SECTIONS.map((section) => [section, data.rows.filter((row) => row.section === section).reduce((sum, row) => sum + (Number(row.amounts[month]) || 0), 0)]).filter((entry) => entry[1] !== 0);

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="light" />
      <View style={styles.app}>
        <Image pointerEvents="none" source={require("./assets/icon.png")} style={styles.bgIcon} />
        <Text pointerEvents="none" style={styles.bgDollar}>$</Text>
        <View style={styles.header}>
          <Image source={require("./assets/icon.png")} style={styles.logo} />
          <View style={styles.brand}>
            <Text style={styles.title}>BudgetFlow</Text>
            <Text style={styles.subtitle}>{data.planName}</Text>
          </View>
          <Text style={styles.saved}>Saved</Text>
        </View>

        <ScrollView contentContainerStyle={styles.content}>
          {screen === "Overview" && (
            <>
              <View style={styles.hero}>
                <Text style={styles.heroLabel}>Money left over</Text>
                <Text style={styles.heroValue}>{money(monthTotals.income - monthTotals.expense)}</Text>
                <Text style={styles.heroSub}>{MONTHS[month]} snapshot</Text>
              </View>
              <View style={styles.metrics}>
                <Metric label="Income" value={money(monthTotals.income)} />
                <Metric label="Expenses" value={money(monthTotals.expense)} />
                <Metric label="Cards" value={money(monthTotals.cards)} />
                <Metric label="Annual left" value={money(annualLeft)} />
              </View>
              <PickerField label="Active Month" value={MONTHS[month]} options={MONTHS} onChange={(value) => setMonth(MONTHS.indexOf(value))} />
              {sectionTotals.map(([section, value]) => <View key={section} style={styles.card}><Text style={styles.pill}>{section}</Text><Text style={styles.cardValue}>{money(value)}</Text></View>)}
            </>
          )}

          {screen === "Budget" && (
            <>
              <ActionTitle title="Budget Inputs" action="Add" onPress={() => setData((current) => ({ ...current, rows: [{ id: `row-${Date.now()}`, section: "Income", category: "New Budget Field", amounts: Array(12).fill(0), notes: "" }, ...current.rows] }))} />
              <PickerField label="Active Month" value={MONTHS[month]} options={MONTHS} onChange={(value) => setMonth(MONTHS.indexOf(value))} />
              <InputField label="Search" value={budgetSearch} onChangeText={setBudgetSearch} />
              {visibleRows.map((row) => (
                <View key={row.id} style={styles.card}>
                  <PickerField label="Section" value={row.section} options={SECTIONS} onChange={(section) => updateRow(row.id, { section })} />
                  <PickerField label="Category Options" value={row.category} options={[...(CATEGORIES[row.section] || []), "Custom"]} onChange={(category) => category !== "Custom" && updateRow(row.id, { category })} />
                  <InputField label="Category / Account" value={row.category} onChangeText={(category) => updateRow(row.id, { category })} />
                  <InputField label={MONTHS[month]} value={row.amounts[month] ? String(row.amounts[month]) : ""} onChangeText={(value) => updateAmount(row.id, value)} numeric />
                  <InputField label="Notes" value={row.notes} onChangeText={(notes) => updateRow(row.id, { notes })} multiline />
                </View>
              ))}
            </>
          )}

          {screen === "Cards" && (
            <>
              <ActionTitle title="Credit Cards" action="Add" onPress={() => setData((current) => ({ ...current, cards: [{ id: `card-${Date.now()}`, name: "New Credit Card", balance: 0, rate: 0, due: "", payment: 0, notes: "" }, ...current.cards] }))} />
              <InputField label="Search" value={cardSearch} onChangeText={setCardSearch} />
              {visibleCards.map((card) => (
                <View key={card.id} style={styles.card}>
                  <InputField label="Card Name" value={card.name} onChangeText={(name) => updateCard(card.id, { name })} />
                  <InputField label="Balance" value={card.balance ? String(card.balance) : ""} onChangeText={(value) => updateCard(card.id, { balance: toNumber(value) })} numeric />
                  <InputField label="Interest Rate %" value={card.rate ? String(card.rate) : ""} onChangeText={(value) => updateCard(card.id, { rate: toNumber(value) })} numeric />
                  <PickerField label="Due Date" value={card.due || "No date"} options={DUE_DATES} onChange={(due) => updateCard(card.id, { due })} />
                  <InputField label="Minimum Payment" value={card.payment ? String(card.payment) : ""} onChangeText={(value) => updateCard(card.id, { payment: toNumber(value) })} numeric />
                  <InputField label="Notes" value={card.notes} onChangeText={(notes) => updateCard(card.id, { notes })} multiline />
                </View>
              ))}
            </>
          )}

          {screen === "Tools" && (
            <View style={styles.card}>
              <InputField label="Plan Name" value={data.planName} onChangeText={(planName) => setData((current) => ({ ...current, planName }))} />
              <Pressable style={styles.primary} onPress={() => Share.share({ title: "BudgetFlow Data", message: JSON.stringify(data, null, 2) })}><Text style={styles.primaryText}>Export JSON Backup</Text></Pressable>
              <Pressable style={styles.danger} onPress={() => Alert.alert("Reset data?", "Restore original sheet values.", [{ text: "Cancel" }, { text: "Reset", style: "destructive", onPress: () => setData(starter()) }])}><Text style={styles.dangerText}>Reset to Sheet Values</Text></Pressable>
            </View>
          )}
        </ScrollView>

        <View style={styles.nav}>{["Overview", "Budget", "Cards", "Tools"].map((item) => <Pressable key={item} style={[styles.navItem, screen === item && styles.navActive]} onPress={() => setScreen(item)}><Text style={[styles.navText, screen === item && styles.navTextActive]}>{item}</Text></Pressable>)}</View>
      </View>
    </SafeAreaView>
  );
}

function Metric({ label, value }) {
  return <View style={styles.metric}><Text style={styles.metricLabel}>{label}</Text><Text style={styles.metricValue}>{value}</Text></View>;
}

function ActionTitle({ title, action, onPress }) {
  return <View style={styles.actionTitle}><Text style={styles.sectionTitle}>{title}</Text><Pressable style={styles.add} onPress={onPress}><Text style={styles.addText}>{action}</Text></Pressable></View>;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#071224" },
  app: { flex: 1, backgroundColor: "#071224" },
  bgIcon: { position: "absolute", width: 330, height: 330, right: -120, top: 90, opacity: 0.14, borderRadius: 8 },
  bgDollar: { position: "absolute", left: -36, bottom: 70, color: "#14F1A8", fontSize: 220, fontWeight: "900", opacity: 0.08 },
  header: { flexDirection: "row", alignItems: "center", gap: 10, padding: 16, borderBottomColor: "rgba(255,255,255,.14)", borderBottomWidth: 1 },
  logo: { width: 44, height: 44, borderRadius: 8 },
  brand: { flex: 1 },
  title: { color: "#FFFFFF", fontSize: 20, fontWeight: "900" },
  subtitle: { color: "#B8C7DC", fontSize: 12, marginTop: 2 },
  saved: { color: "#14A673", backgroundColor: "rgba(20,166,115,.15)", paddingHorizontal: 10, paddingVertical: 7, borderRadius: 8, overflow: "hidden", fontWeight: "900" },
  content: { padding: 16, paddingBottom: 112 },
  hero: { backgroundColor: "#0B7BFF", borderRadius: 8, padding: 18, marginBottom: 12 },
  heroLabel: { color: "#DAEAFF", fontSize: 12, fontWeight: "900", textTransform: "uppercase" },
  heroValue: { color: "#FFFFFF", fontSize: 42, fontWeight: "900", marginVertical: 8 },
  heroSub: { color: "#FFFFFF", fontSize: 14, fontWeight: "700" },
  metrics: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  metric: { width: "48.5%", backgroundColor: "rgba(255,255,255,.96)", borderRadius: 8, padding: 12, minHeight: 86, borderTopWidth: 4, borderTopColor: "#14A673" },
  metricLabel: { color: "#687086", fontSize: 11, fontWeight: "900", textTransform: "uppercase" },
  metricValue: { color: "#172033", fontSize: 17, fontWeight: "900", marginTop: 8 },
  card: { backgroundColor: "rgba(255,255,255,.96)", borderRadius: 8, padding: 13, marginBottom: 10 },
  pill: { alignSelf: "flex-start", color: "#FFFFFF", backgroundColor: "#1769FF", paddingHorizontal: 9, paddingVertical: 6, borderRadius: 7, overflow: "hidden", fontSize: 11, fontWeight: "900" },
  cardValue: { color: "#172033", fontSize: 23, fontWeight: "900", marginTop: 8 },
  field: { marginBottom: 10 },
  label: { color: "#687086", fontSize: 11, fontWeight: "900", marginBottom: 6, textTransform: "uppercase" },
  input: { minHeight: 44, borderRadius: 8, borderWidth: 1, borderColor: "#D7DEEA", backgroundColor: "#FBFDFF", color: "#172033", paddingHorizontal: 12, fontSize: 15, fontWeight: "700" },
  textArea: { minHeight: 76, paddingTop: 11, textAlignVertical: "top" },
  picker: { minHeight: 44, borderRadius: 8, borderWidth: 1, borderColor: "#D7DEEA", backgroundColor: "#FBFDFF", paddingHorizontal: 12, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  pickerText: { color: "#172033", fontSize: 15, fontWeight: "800" },
  chevron: { color: "#687086", fontWeight: "900" },
  shade: { flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(0,0,0,.42)" },
  sheet: { maxHeight: "72%", backgroundColor: "#FFFFFF", borderTopLeftRadius: 8, borderTopRightRadius: 8, padding: 14 },
  sheetHead: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 },
  sheetTitle: { color: "#172033", fontSize: 18, fontWeight: "900" },
  done: { backgroundColor: "#E8F0FF", borderRadius: 8, paddingHorizontal: 12, paddingVertical: 8 },
  doneText: { color: "#1769FF", fontWeight: "900" },
  option: { minHeight: 48, justifyContent: "center", borderRadius: 8, backgroundColor: "#F6F8FB", paddingHorizontal: 12, marginBottom: 6 },
  optionActive: { backgroundColor: "#1769FF" },
  optionText: { color: "#172033", fontSize: 15, fontWeight: "800" },
  optionTextActive: { color: "#FFFFFF" },
  actionTitle: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
  sectionTitle: { color: "#FFFFFF", fontSize: 19, fontWeight: "900" },
  add: { backgroundColor: "#FFFFFF", borderRadius: 8, minHeight: 42, paddingHorizontal: 16, justifyContent: "center" },
  addText: { color: "#172033", fontWeight: "900" },
  primary: { backgroundColor: "#1769FF", minHeight: 46, borderRadius: 8, alignItems: "center", justifyContent: "center", marginTop: 6 },
  primaryText: { color: "#FFFFFF", fontWeight: "900" },
  danger: { backgroundColor: "#FDECEF", borderColor: "#F5B8C1", borderWidth: 1, minHeight: 46, borderRadius: 8, alignItems: "center", justifyContent: "center", marginTop: 10 },
  dangerText: { color: "#DC3F4D", fontWeight: "900" },
  nav: { position: "absolute", left: 12, right: 12, bottom: 12, flexDirection: "row", gap: 6, padding: 6, backgroundColor: "rgba(255,255,255,.96)", borderRadius: 8 },
  navItem: { flex: 1, minHeight: 50, alignItems: "center", justifyContent: "center", borderRadius: 7 },
  navActive: { backgroundColor: "#172033" },
  navText: { color: "#687086", fontSize: 12, fontWeight: "900" },
  navTextActive: { color: "#FFFFFF" }
});
