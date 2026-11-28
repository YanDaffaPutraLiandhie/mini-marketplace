
import { Resend } from "resend";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const apiKey = process.env.RESEND_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "Email service is not configured" },
        { status: 503 }
      );
    }

    const body = await req.json();

    const {
      listingTitle,
      listingId,
      sellerEmail,
      buyerEmail,
      message,
    } = body;

    if (
      !listingTitle ||
      !listingId ||
      !sellerEmail ||
      !buyerEmail ||
      !message
    ) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    if (
      typeof sellerEmail !== "string" ||
      typeof buyerEmail !== "string" ||
      typeof message !== "string" ||
      typeof listingTitle !== "string" ||
      typeof listingId !== "string"
    ) {
      return NextResponse.json(
        { error: "Invalid input" },
        { status: 400 }
      );
    }

    if (
      sellerEmail.length > 255 ||
      buyerEmail.length > 255 ||
      message.length > 3000 ||
      listingTitle.length > 255
    ) {
      return NextResponse.json(
        { error: "Input too long" },
        { status: 400 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (
      !emailRegex.test(sellerEmail) ||
      !emailRegex.test(buyerEmail)
    ) {
      return NextResponse.json(
        { error: "Invalid email address" },
        { status: 400 }
      );
    }

    const resend = new Resend(apiKey);

    const { data, error } = await resend.emails.send({
      from: "MiniMarket <onboarding@resend.dev>",
      to: sellerEmail,
      replyTo: buyerEmail,
      subject: `New message about: ${listingTitle}`,
      text: `
You received a new message about your marketplace listing.

Item: ${listingTitle}

Buyer email: ${buyerEmail}

Message:
${message}

Listing ID: ${listingId}
      `,
    });

    if (error) {
      console.error("Resend error:", error);

      return NextResponse.json(
        { error: "Failed to send email" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      emailId: data?.id,
    });
  } catch (error) {
    console.error("Notification error:", error);

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
