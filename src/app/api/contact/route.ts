import { NextResponse } from 'next/server';
import { sendEmail } from '@/lib/brevo';

export async function POST(request: Request) {
  try {
    const { firstName, lastName, email, phone, serviceType, location, dueDate, weeks, message } = await request.json();

    if (!firstName || !email || !phone || !message) {
      return NextResponse.json({ success: false, error: "Missing required fields" }, { status: 400 });
    }

    const receivers = (process.env.BREVO_RECEIVER_EMAILS || "").split(',').map(e => e.trim()).filter(e => e !== "");

    if (receivers.length === 0) {
      return NextResponse.json({ success: false, error: "No receivers configured" }, { status: 500 });
    }

    const htmlContent = `
      <div style="font-family: sans-serif; padding: 20px; color: #333333; background-color: #ffffff;">
        <h2 style="color: #111111; border-bottom: 2px solid #eeeeee; padding-bottom: 10px;">새로운 고객 문의 도착</h2>
        <p><strong style="color: #000000;">이름:</strong> ${firstName} ${lastName || ""}</p>
        <p><strong style="color: #000000;">이메일:</strong> ${email}</p>
        <p><strong style="color: #000000;">전화번호:</strong> ${phone}</p>
        <p><strong style="color: #000000;">원하는 서비스:</strong> ${serviceType || "미선택"}</p>
        <p><strong style="color: #000000;">지역:</strong> ${location || "미입력"}</p>
        <p><strong style="color: #000000;">출산 예정일:</strong> ${dueDate || "미입력"}</p>
        <p><strong style="color: #000000;">희망 기간:</strong> ${weeks || "미선택"}</p>
        <p style="margin-top: 20px; font-weight: bold; color: #000000;">[문의 내용]</p>
        <div style="background-color: #f9f9f9; padding: 15px; border-radius: 8px; color: #333333; border: 1px solid #eeeeee;">
          ${message.replace(/\n/g, '<br>')}
        </div>
        <p style="margin-top: 30px; font-size: 0.9em; color: #777777;">
          * 이 메일은 HappyMom 웹사이트 문의하기 폼을 통해 자동 발송되었습니다.
        </p>
      </div>
    `;

    const result = await sendEmail({
      to: receivers,
      subject: `[HappyMom] 새로운 고객 문의: ${firstName} ${lastName || ""}`,
      htmlContent: htmlContent,
      replyTo: {
        name: `${firstName} ${lastName || ""}`.trim(),
        email: email
      }
    });

    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error }, { status: 500 });
    }

    return NextResponse.json({ success: true });

  } catch (error) {
    console.error("API error:", error);
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 });
  }
}
