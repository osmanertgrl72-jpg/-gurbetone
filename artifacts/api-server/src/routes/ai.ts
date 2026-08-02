import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
import { db, aiMessagesTable } from "@workspace/db";

const router: IRouter = Router();

// Simple AI responses without external API (can be upgraded later)
const RESPONSES_TR: Record<string, string> = {
  gumruk: "Almanya'ya eşya getirirken 430 Euro'ya kadar değerinde mal gümrüksüz geçebilir. Alkol ve tütün ürünleri için ayrı limitler uygulanır. Detaylı bilgi için yerel gümrük ofisiyle iletişime geçin.",
  emeklilik: "Almanya'da emeklilik için en az 5 yıl sigorta priminiz olması gerekir. Türkiye ile Almanya arasında sosyal güvenlik anlaşması bulunmaktadır.",
  saglık: "Almanya'da sağlık sigortası zorunludur. Çalışıyorsanız işvereniniz sizi otomatik olarak sigortalar. Kendinizi AOK, TK veya başka bir kasa üzerinden sigorta ettirmeniz gerekir.",
  pasaport: "Türk pasaportunuzu yenilemek için Berlin veya Frankfurt'taki Türk konsolosluklarına başvurabilirsiniz. Randevu için konsolosluk web sitesini ziyaret edin.",
  default: "Merhaba! Ben GurbetOne AI asistanıyım. Gümrük, emeklilik, sağlık sigortası, pasaport işlemleri ve Almanya'da yaşamla ilgili sorularınızı yanıtlayabilirim."
};

const RESPONSES_DE: Record<string, string> = {
  zoll: "Bei der Einreise nach Deutschland können Waren bis zu einem Wert von 430 Euro zollfrei mitgebracht werden. Für Alkohol und Tabak gelten separate Grenzen.",
  rente: "Für die Rente in Deutschland sind mindestens 5 Beitragsjahre erforderlich. Es gibt ein Sozialversicherungsabkommen zwischen der Türkei und Deutschland.",
  default: "Hallo! Ich bin der GurbetOne KI-Assistent. Ich kann Ihnen bei Fragen zu Zoll, Rente, Krankenversicherung und dem Leben in Deutschland helfen."
};

router.post("/ai/chat", async (req, res): Promise<void> => {
  const { message, language = "tr" } = req.body;
  const userId = req.body.userId || 1;
  if (!message) { res.status(400).json({ error: "message zorunludur" }); return; }

  // Save user message
  await db.insert(aiMessagesTable).values({ userId, role: "user", content: message, language });

  // Generate simple response
  const responses = language === "de" ? RESPONSES_DE : RESPONSES_TR;
  const msgLower = message.toLowerCase();
  let reply = responses.default;
  for (const [key, value] of Object.entries(responses)) {
    if (msgLower.includes(key)) { reply = value; break; }
  }

  // Add suggestions
  const suggestions = language === "de"
    ? ["Was ist beim Zoll erlaubt?", "Wie beantrage ich Rente?", "Krankenversicherung Türken"]
    : ["Gümrükte ne kadar eşya getirebilirim?", "Emeklilik haklarım neler?", "Sağlık sigortası nasıl yaptırılır?"];

  // Save assistant message
  await db.insert(aiMessagesTable).values({ userId, role: "assistant", content: reply, language });

  res.json({ reply, language, suggestions });
});

router.get("/ai/history", async (req, res): Promise<void> => {
  const userId = parseInt((req.query.userId as string) || "1", 10);
  const messages = await db.select().from(aiMessagesTable)
    .where(eq(aiMessagesTable.userId, userId))
    .orderBy(desc(aiMessagesTable.createdAt)).limit(100);
  res.json(messages.reverse());
});

export default router;
