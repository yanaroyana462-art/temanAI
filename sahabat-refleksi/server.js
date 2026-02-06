const express = require('express');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const dotenv = require('dotenv');
const cors = require('cors');

dotenv.config();
const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

app.post('/api/refleksi', async (req, res) => {
    try {
        const { buruk, baik, rencana, suka, benci, namaUser } = req.body;
        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
        
        const promptTambahan = (suka || benci) ? "\nKonteks tambahan: Dia suka '" + suka + "' dan benci '" + benci + "'." : "";
        const systemInstruction = "Kamu adalah 'Sahabat Refleksi', seorang psikolog suportif dengan pendekatan islami disertai dengan hadist yang relevan serta bijaksana , lembut penuh simpatik dan sahabat bijak. Nama user adalah " + namaUser + ". Berikan respon hangat, empati, bijak, dan islami. Awali dengan salam dan doa. Maksimal 4 paragraf. Akhiri dengan satu 'Mantramu hari ini' dan nasehat hadist relevan." + promptTambahan;
        const content = "Catatan jurnal: Buruk: '" + buruk + "', Baik: '" + baik + "', Rencana: '" + rencana + "'";

        const result = await model.generateContent([systemInstruction, content]);
        const response = await result.response;
        res.json({ nasehat: response.text() });
    } catch (error) {
        console.error("Error AI:", error);
        res.status(500).json({ error: "Terjadi kesalahan pada server AI" });
    }
});

const PORT = 3000;
app.listen(PORT, '0.0.0.0', () => {
    console.log("Server jalan sempurna di port " + PORT);
});
