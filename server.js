const express = require('express');
const cors = require('cors');
const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

const app = express();
const PORT = 8080;

// 구글 Gemini 초기화 (환경변수에서 키를 자동으로 가져옵니다)
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

app.use(cors());
app.use(express.json());

app.post('/api/ai-analyze', async (req, res) => {
    const patientData = req.body;
    console.log("요청받은 EMR 데이터 수신 완료. Gemini AI 분석을 시작합니다...");

    try {
        // 사용할 모델 지정 (무료이고 빠름)
        const model = genAI.getGenerativeModel({ model: "gemini-3.5-flash" });

        const prompt = `
        당신은 대학병원 수석 전문의 수준의 임상 추론 능력을 가진 'Smart EMR AI 어시스턴트'입니다.
        제공되는 환자의 EMR 데이터를 분석하여 임상적 위험도를 평가하세요.
        
        반드시 아래의 JSON 형식으로만 응답해야 합니다:
        {
            "title": "분석의 핵심 제목 (예: 🚨 위장관 출혈 의심 징후 감지)",
            "summary": "현재 환자 상태에 대한 1~2줄 요약",
            "details": ["비정상 수치나 주목해야 할 임상 데이터 1", "데이터 2"],
            "recommendation": "간호사 및 주치의가 즉각적으로 취해야 할 행동 처방"
        }

        환자 EMR 데이터: ${JSON.stringify(patientData)}
        `;

        // JSON 형태로 출력하도록 강제
        const result = await model.generateContent({
            contents: [{ role: "user", parts: [{ text: prompt }]}],
            generationConfig: { responseMimeType: "application/json" }
        });

        const aiInsight = JSON.parse(result.response.text());
        console.log("AI 분석 완료:", aiInsight);
        
        res.json(aiInsight);

    } catch (error) {
        console.error("AI API 통신 오류:", error);
        res.status(500).json({ 
            title: "⚠️ AI 분석 실패", 
            summary: "AI 처리 중 오류가 발생했습니다.", 
            details: ["API 키 설정 또는 네트워크 상태를 확인하세요."], 
            recommendation: "백엔드 로그를 확인해 주세요." 
        });
    }
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 무료 Gemini 연동 백엔드 서버가 http://127.0.0.1:${PORT} 에서 실행 중입니다.`);
});