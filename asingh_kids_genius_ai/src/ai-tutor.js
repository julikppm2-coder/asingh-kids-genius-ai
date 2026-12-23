// Asingh Kids Genius AI - safe, offline-first tutor fallback.
// Real AI answers require a secure server endpoint; never put API keys in this file.
export async function askTutor(question, language="hi", ageGroup="3-5") {
  const q = (question || "").trim().toLowerCase();
  const lessons = [
    {keys:["अ","अनार","anar"], hi:"अ से अनार। अनार एक फल है। इसका रंग अक्सर लाल होता है।", en:"A is for Apple. An apple is a fruit."},
    {keys:["आ","आम","mango"], hi:"आ से आम। आम को फलों का राजा कहा जाता है।", en:"M is for Mango. Mango is a sweet fruit."},
    {keys:["1","एक","one","गिनती"], hi:"चलो गिनती सीखें: १, २, ३, ४, ५। अब मेरे साथ बोलो!", en:"Let's count: one, two, three, four, five. Say it with me!"},
    {keys:["रंग","colour","color"], hi:"तीन रंग पहचानो: लाल, पीला और नीला। आसपास इन रंगों की चीजें खोजो।", en:"Let's name three colours: red, yellow and blue."},
    {keys:["पानी","water"], hi:"पानी पीना हमारे शरीर के लिए जरूरी है। साफ पानी पियो।", en:"Water is important for our body. Drink clean water."},
    {keys:["जानवर","animal","dog","कुत्ता"], hi:"कुत्ता एक पालतू जानवर है। वह भौंकता है: भौं-भौं!", en:"A dog is a pet animal. It says: woof woof!"}
  ];
  const hit = lessons.find(x => x.keys.some(k => q.includes(k)));
  if (hit) return language==="en" ? hit.en : hit.hi;
  return language==="en"
    ? "Good question! Let's learn step by step. Ask me about letters, numbers, colours, fruits, animals or water."
    : "बहुत अच्छा सवाल! चलो धीरे-धीरे सीखते हैं। मुझसे अक्षर, गिनती, रंग, फल, जानवर या पानी के बारे में पूछो।";
}
