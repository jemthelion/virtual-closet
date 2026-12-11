export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({error:'POST 요청만 지원합니다.'});
  if (!process.env.OPENAI_API_KEY) return res.status(503).json({error:'AI 기능이 아직 설정되지 않았습니다. 배포 환경에 OPENAI_API_KEY를 설정해 주세요.'});
  const {items, question} = req.body || {};
  if (!Array.isArray(items) || !items.length || typeof question !== 'string' || !question.trim()) return res.status(400).json({error:'옷과 질문을 입력해 주세요.'});
  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method:'POST', headers:{'Content-Type':'application/json',Authorization:`Bearer ${process.env.OPENAI_API_KEY}`},
      body:JSON.stringify({model:process.env.OPENAI_MODEL || 'gpt-4o-mini',max_tokens:450,messages:[
        {role:'system',content:'당신은 친절한 한국어 패션 스타일리스트입니다. 제공된 옷장 목록의 텍스트 정보만 사용하여 구체적인 조합과 이유를 간결하게 제안하세요. 이미지를 보거나 실시간 날씨를 확인했다고 주장하지 마세요. 목록에 없는 옷은 보유한 것처럼 제안하지 마세요.'},
        {role:'user',content:JSON.stringify({closet:items.slice(0,60).map(({name,category,color,season})=>({name,category,color,season})),question:question.slice(0,1000)})}
      ]})
    });
    if (!response.ok) throw new Error('AI 서비스 요청에 실패했습니다. API 설정과 사용량을 확인해 주세요.');
    const data = await response.json();
    return res.status(200).json({answer:data.choices?.[0]?.message?.content || '응답을 받지 못했습니다.'});
  } catch (error) { return res.status(502).json({error:error.message || 'AI 연결에 실패했습니다.'}); }
}
