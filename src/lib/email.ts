import { Resend } from "resend";

const ADMIN_EMAIL = "admin@raymondgray.com";
const FROM_EMAIL = "Raymond Gray <notifications@raymond-gray.org>";

/** Escape user-provided strings for safe insertion into HTML email templates. */
function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function getResendClient() {
  const apiKey = process.env.RESEND_API_KEY;
  return apiKey ? new Resend(apiKey) : null;
}

interface BookingNotification {
  jobId: string;
  fullName: string;
  whatsappNumber: string;
  email?: string | null;
  location: string;
  vehicleMake: string;
  vehicleModel: string;
  regNumber: string;
  odometer?: string | null;
  serviceType: string;
  description: string;
  preferredDate?: string | null;
}

interface InquiryNotification {
  name: string;
  email: string;
  phone: string;
  address?: string;
  serviceType: string;
  message: string;
}

/**
 * Send an email notification to the admin when a new vehicle booking is created.
 * Non-blocking: logs errors but doesn't throw.
 */
export async function sendAdminBookingNotification(
  booking: BookingNotification
): Promise<void> {
  const resend = getResendClient();
  if (!resend) {
    console.warn("[Email] RESEND_API_KEY not configured, skipping notification.");
    return;
  }

  try {
    await resend.emails.send({
      from: FROM_EMAIL,
      to: ADMIN_EMAIL,
      subject: `New Vehicle Booking: ${escapeHtml(booking.jobId)} — ${escapeHtml(booking.vehicleMake)} ${escapeHtml(booking.vehicleModel)}`,
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: #0f172a; color: white; padding: 24px; border-radius: 12px 12px 0 0;">
            <h1 style="margin: 0; font-size: 20px;">New Vehicle Booking</h1>
            <p style="margin: 8px 0 0; opacity: 0.7; font-size: 14px;">Job ID: <strong>${escapeHtml(booking.jobId)}</strong></p>
          </div>

          <div style="background: white; padding: 24px; border: 1px solid #e2e8f0; border-top: none;">
            <h2 style="font-size: 16px; color: #1e293b; margin: 0 0 16px; border-bottom: 1px solid #e2e8f0; padding-bottom: 8px;">Customer Details</h2>
            <table style="width: 100%; font-size: 14px; border-collapse: collapse;">
              <tr><td style="padding: 6px 0; color: #64748b; width: 140px;">Name</td><td style="padding: 6px 0; font-weight: 600;">${escapeHtml(booking.fullName)}</td></tr>
              <tr><td style="padding: 6px 0; color: #64748b;">WhatsApp</td><td style="padding: 6px 0; font-weight: 600;">${escapeHtml(booking.whatsappNumber)}</td></tr>
              ${booking.email ? `<tr><td style="padding: 6px 0; color: #64748b;">Email</td><td style="padding: 6px 0;">${escapeHtml(booking.email)}</td></tr>` : ""}
              <tr><td style="padding: 6px 0; color: #64748b;">Location</td><td style="padding: 6px 0;">${escapeHtml(booking.location)}</td></tr>
            </table>

            <h2 style="font-size: 16px; color: #1e293b; margin: 24px 0 16px; border-bottom: 1px solid #e2e8f0; padding-bottom: 8px;">Vehicle Details</h2>
            <table style="width: 100%; font-size: 14px; border-collapse: collapse;">
              <tr><td style="padding: 6px 0; color: #64748b; width: 140px;">Vehicle</td><td style="padding: 6px 0; font-weight: 600;">${escapeHtml(booking.vehicleMake)} ${escapeHtml(booking.vehicleModel)}</td></tr>
              <tr><td style="padding: 6px 0; color: #64748b;">Registration</td><td style="padding: 6px 0; font-weight: 600;">${escapeHtml(booking.regNumber)}</td></tr>
              ${booking.odometer ? `<tr><td style="padding: 6px 0; color: #64748b;">Odometer</td><td style="padding: 6px 0;">${escapeHtml(booking.odometer)}</td></tr>` : ""}
              <tr><td style="padding: 6px 0; color: #64748b;">Service Type</td><td style="padding: 6px 0;"><span style="background: #dbeafe; color: #1d4ed8; padding: 2px 8px; border-radius: 4px; font-weight: 600; font-size: 12px;">${escapeHtml(booking.serviceType)}</span></td></tr>
            </table>

            <h2 style="font-size: 16px; color: #1e293b; margin: 24px 0 16px; border-bottom: 1px solid #e2e8f0; padding-bottom: 8px;">Request</h2>
            <p style="font-size: 14px; color: #334155; line-height: 1.6; background: #f8fafc; padding: 12px; border-radius: 8px; border: 1px solid #e2e8f0;">${escapeHtml(booking.description)}</p>
            ${booking.preferredDate ? `<p style="font-size: 13px; color: #64748b; margin-top: 8px;">Preferred: ${escapeHtml(booking.preferredDate)}</p>` : ""}
          </div>
          
          <div style="background: #f8fafc; padding: 16px 24px; border: 1px solid #e2e8f0; border-top: none; border-radius: 0 0 12px 12px; text-align: center;">
            <p style="margin: 0; font-size: 12px; color: #64748b;">Raymond Gray – Vehicle Repairs & Servicing</p>
          </div>
        </div>
      `,
    });

    console.info(`[Email] Admin notification sent for ${booking.jobId}`);
  } catch (error) {
    console.error("[Email] Failed to send admin notification:", error);
  }
}

/**
 * Send an email notification to the admin when a new general inquiry/repair is requested.
 */
export async function sendAdminInquiryNotification(
  inquiry: InquiryNotification
): Promise<void> {
  const resend = getResendClient();
  if (!resend) {
    return;
  }

  try {
    await resend.emails.send({
      from: FROM_EMAIL,
      to: ADMIN_EMAIL,
      subject: `New Service Request: ${escapeHtml(inquiry.serviceType)} — ${escapeHtml(inquiry.name)}`,
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: #0f172a; color: white; padding: 24px; border-radius: 12px 12px 0 0;">
            <h1 style="margin: 0; font-size: 20px;">New Service Request</h1>
            <p style="margin: 8px 0 0; opacity: 0.7; font-size: 14px;">Type: <strong>${escapeHtml(inquiry.serviceType)}</strong></p>
          </div>

          <div style="background: white; padding: 24px; border: 1px solid #e2e8f0; border-top: none;">
            <h2 style="font-size: 16px; color: #1e293b; margin: 0 0 16px; border-bottom: 1px solid #e2e8f0; padding-bottom: 8px;">Customer Details</h2>
            <table style="width: 100%; font-size: 14px; border-collapse: collapse;">
              <tr><td style="padding: 6px 0; color: #64748b; width: 140px;">Name</td><td style="padding: 6px 0; font-weight: 600;">${escapeHtml(inquiry.name)}</td></tr>
              <tr><td style="padding: 6px 0; color: #64748b;">WhatsApp</td><td style="padding: 6px 0; font-weight: 600;">${escapeHtml(inquiry.phone)}</td></tr>
              <tr><td style="padding: 6px 0; color: #64748b;">Email</td><td style="padding: 6px 0;">${escapeHtml(inquiry.email)}</td></tr>
              ${inquiry.address ? `<tr><td style="padding: 6px 0; color: #64748b;">Address</td><td style="padding: 6px 0;">${escapeHtml(inquiry.address)}</td></tr>` : ""}
            </table>

            <h2 style="font-size: 16px; color: #1e293b; margin: 24px 0 16px; border-bottom: 1px solid #e2e8f0; padding-bottom: 8px;">Request Details</h2>
            <div style="font-size: 14px; color: #334155; line-height: 1.6; background: #f8fafc; padding: 16px; border-radius: 8px; border: 1px solid #e2e8f0; white-space: pre-wrap;">${escapeHtml(inquiry.message)}</div>
          </div>
          
          <div style="background: #f8fafc; padding: 16px 24px; border: 1px solid #e2e8f0; border-top: none; border-radius: 0 0 12px 12px; text-align: center;">
            <p style="margin: 0; font-size: 12px; color: #64748b;">Raymond Gray – Professional Maintenance & Repairs</p>
          </div>
        </div>
      `,
    });

    console.info(`[Email] Admin inquiry notification sent for ${inquiry.name}`);
  } catch (error) {
    console.error("[Email] Failed to send admin inquiry notification:", error);
  }
}

/**
 * Send a confirmation email to the customer (if they provided an email).
 * Non-blocking.
 */
export async function sendCustomerConfirmation(
  booking: BookingNotification
): Promise<void> {
  const resend = getResendClient();
  if (!resend || !booking.email) {
    return;
  }

  try {
    await resend.emails.send({
      from: FROM_EMAIL,
      to: booking.email,
      subject: `Booking Confirmed — ${escapeHtml(booking.jobId)}`,
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: #0f172a; color: white; padding: 24px; border-radius: 12px 12px 0 0;">
            <h1 style="margin: 0; font-size: 20px;">Booking Confirmed</h1>
            <p style="margin: 8px 0 0; opacity: 0.7; font-size: 14px;">Thank you for choosing Raymond Gray</p>
          </div>

          <div style="background: white; padding: 24px; border: 1px solid #e2e8f0; border-top: none;">
            <p style="font-size: 16px; color: #1e293b;">Hi ${escapeHtml(booking.fullName)},</p>
            <p style="font-size: 14px; color: #475569; line-height: 1.6;">Your vehicle service booking has been received. Here are your details:</p>

            <div style="background: #f0f9ff; border: 2px dashed #93c5fd; border-radius: 12px; padding: 20px; margin: 20px 0; text-align: center;">
              <p style="margin: 0 0 4px; font-size: 12px; color: #64748b; text-transform: uppercase; letter-spacing: 2px; font-weight: 600;">Your Job ID</p>
              <p style="margin: 0; font-size: 28px; font-family: monospace; font-weight: 700; color: #1d4ed8;">${escapeHtml(booking.jobId)}</p>
              <p style="margin: 8px 0 0; font-size: 12px; color: #64748b;">Use this to track your booking</p>
            </div>

            <table style="width: 100%; font-size: 14px; border-collapse: collapse;">
              <tr><td style="padding: 6px 0; color: #64748b; width: 140px;">Vehicle</td><td style="padding: 6px 0; font-weight: 600;">${escapeHtml(booking.vehicleMake)} ${escapeHtml(booking.vehicleModel)} (${escapeHtml(booking.regNumber)})</td></tr>
              <tr><td style="padding: 6px 0; color: #64748b;">Service</td><td style="padding: 6px 0;"><span style="background: #dbeafe; color: #1d4ed8; padding: 2px 8px; border-radius: 4px; font-weight: 600; font-size: 12px;">${escapeHtml(booking.serviceType)}</span></td></tr>
            </table>
            
            <div style="margin-top: 24px; padding-top: 16px; border-top: 1px solid #e2e8f0;">
              <p style="font-size: 14px; color: #475569; line-height: 1.6;"><strong>What happens next?</strong></p>
              <ol style="font-size: 14px; color: #475569; line-height: 1.8; padding-left: 16px;">
                <li>We'll review your request within 1 working day</li>
                <li>You'll receive a detailed quote via WhatsApp</li>
                <li>Once approved, we'll schedule the service</li>
              </ol>
            </div>

            <div style="text-align: center; margin-top: 24px;">
              <a href="https://wa.me/233551010108?text=Hi%2C%20my%20Job%20ID%20is%20${booking.jobId}" style="display: inline-block; background: #16a34a; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 600; font-size: 14px;">💬 WhatsApp Us for Updates</a>
            </div>
          </div>
          
          <div style="background: #f8fafc; padding: 16px 24px; border: 1px solid #e2e8f0; border-top: none; border-radius: 0 0 12px 12px; text-align: center;">
            <p style="margin: 0; font-size: 12px; color: #64748b;">Raymond Gray – Professional Vehicle Repairs & Servicing</p>
            <p style="margin: 4px 0 0; font-size: 12px; color: #94a3b8;">+233 551010108 | service@raymond-gray.org</p>
          </div>
        </div>
      `,
    });

    console.info(`[Email] Customer confirmation sent to ${booking.email} for ${booking.jobId}`);
  } catch (error) {
    console.error("[Email] Failed to send customer confirmation:", error);
  }
}

export interface UniversalNotification {
  ref: string;
  sourceDomain: string;
  formType: string;
  customerName: string;
  customerEmail?: string | null;
  customerPhone?: string | null;
  payload: unknown;
}

/**
 * Send an email notification to the admin when a new Universal Request is created.
 */
export async function sendUniversalAdminNotification(
  request: UniversalNotification
): Promise<void> {
  const resend = getResendClient();
  if (!resend) {
    console.warn("[Email] RESEND_API_KEY not configured, skipping universal notification.");
    return;
  }

  try {
    let payloadHtml = "";
    if (request.payload && typeof request.payload === "object") {
      for (const [key, value] of Object.entries(request.payload)) {
        if (value) {
          // simple formatting for the key (camelCase to Title Case)
          const formattedKey = key.replace(/([A-Z])/g, " $1").replace(/^./, (str) => str.toUpperCase());
          payloadHtml += `<tr><td style="padding: 6px 0; color: #64748b; width: 140px; vertical-align: top;">${escapeHtml(formattedKey)}</td><td style="padding: 6px 0; font-weight: 500;">${escapeHtml(String(value))}</td></tr>`;
        }
      }
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://www.raymond-gray.org";
    const portalLink = `${appUrl}/admin/universal-requests?search=${request.ref}`;

    await resend.emails.send({
      from: FROM_EMAIL,
      to: ADMIN_EMAIL,
      subject: `New Request: ${escapeHtml(request.formType)} — ${escapeHtml(request.customerName)}`,
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: #0f172a; color: white; padding: 24px; border-radius: 12px 12px 0 0;">
            <h1 style="margin: 0; font-size: 20px;">New Universal Request</h1>
            <p style="margin: 8px 0 0; opacity: 0.7; font-size: 14px;">Type: <strong>${escapeHtml(request.formType)}</strong></p>
          </div>

          <div style="background: white; padding: 24px; border: 1px solid #e2e8f0; border-top: none;">
            <div style="background: #f0f9ff; border: 2px dashed #93c5fd; border-radius: 12px; padding: 20px; margin-bottom: 24px; text-align: center;">
              <p style="margin: 0 0 4px; font-size: 12px; color: #64748b; text-transform: uppercase; letter-spacing: 2px; font-weight: 600;">Reference</p>
              <p style="margin: 0; font-size: 24px; font-family: monospace; font-weight: 700; color: #1d4ed8;">${escapeHtml(request.ref)}</p>
              <p style="margin: 8px 0 0; font-size: 12px; color: #64748b;">Source: ${escapeHtml(request.sourceDomain)}</p>
            </div>

            <h2 style="font-size: 16px; color: #1e293b; margin: 0 0 16px; border-bottom: 1px solid #e2e8f0; padding-bottom: 8px;">Customer Details</h2>
            <table style="width: 100%; font-size: 14px; border-collapse: collapse; margin-bottom: 24px;">
              <tr><td style="padding: 6px 0; color: #64748b; width: 140px;">Name</td><td style="padding: 6px 0; font-weight: 600;">${escapeHtml(request.customerName)}</td></tr>
              ${request.customerPhone ? `<tr><td style="padding: 6px 0; color: #64748b;">Phone</td><td style="padding: 6px 0; font-weight: 600;">${escapeHtml(request.customerPhone)}</td></tr>` : ""}
              ${request.customerEmail ? `<tr><td style="padding: 6px 0; color: #64748b;">Email</td><td style="padding: 6px 0;">${escapeHtml(request.customerEmail)}</td></tr>` : ""}
            </table>

            <h2 style="font-size: 16px; color: #1e293b; margin: 0 0 16px; border-bottom: 1px solid #e2e8f0; padding-bottom: 8px;">Submission Payload</h2>
            <table style="width: 100%; font-size: 14px; border-collapse: collapse; margin-bottom: 24px;">
              ${payloadHtml || '<tr><td style="padding: 6px 0; color: #64748b;">No additional payload provided.</td></tr>'}
            </table>

            <div style="text-align: center; margin-top: 32px;">
              <a href="${portalLink}" style="display: inline-block; background: #0f172a; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 600; font-size: 14px;">View in Admin Portal &rarr;</a>
            </div>
          </div>
          
          <div style="background: #f8fafc; padding: 16px 24px; border: 1px solid #e2e8f0; border-top: none; border-radius: 0 0 12px 12px; text-align: center;">
            <p style="margin: 0; font-size: 12px; color: #64748b;">Raymond Gray Platform</p>
          </div>
        </div>
      `,
    });

    console.info(`[Email] Admin universal notification sent for ${request.ref}`);
  } catch (error) {
    console.error("[Email] Failed to send admin universal notification:", error);
  }
}

export interface SupportNotification {
  ref: string;
  sourceDomain: string;
  fullName: string;
  email?: string | null;
  phone?: string | null;
  company?: string | null;
  serviceType?: string | null;
  message: string;
}

/**
 * Send an email notification to the admin when a new Support Service Request
 * is created. Non-blocking: logs errors but doesn't throw.
 */
export async function sendSupportServiceNotification(
  request: SupportNotification
): Promise<void> {
  const resend = getResendClient();
  if (!resend) {
    console.warn("[Email] RESEND_API_KEY not configured, skipping support notification.");
    return;
  }

  try {
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://www.raymond-gray.org";
    const portalLink = `${appUrl}/admin/support-requests?search=${request.ref}`;

    const detailRow = (label: string, value?: string | null) =>
      value
        ? `<tr><td style="padding: 6px 0; color: #64748b; width: 140px;">${escapeHtml(label)}</td><td style="padding: 6px 0; font-weight: 600;">${escapeHtml(value)}</td></tr>`
        : "";

    await resend.emails.send({
      from: FROM_EMAIL,
      to: ADMIN_EMAIL,
      subject: `New Support Request: ${escapeHtml(request.fullName)} (${escapeHtml(request.ref)})`,
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: #0f172a; color: white; padding: 24px; border-radius: 12px 12px 0 0;">
            <h1 style="margin: 0; font-size: 20px;">New Support Request</h1>
            <p style="margin: 8px 0 0; opacity: 0.7; font-size: 14px;">${escapeHtml(request.serviceType || "Support Inquiry")}</p>
          </div>

          <div style="background: white; padding: 24px; border: 1px solid #e2e8f0; border-top: none;">
            <div style="background: #f0f9ff; border: 2px dashed #93c5fd; border-radius: 12px; padding: 20px; margin-bottom: 24px; text-align: center;">
              <p style="margin: 0 0 4px; font-size: 12px; color: #64748b; text-transform: uppercase; letter-spacing: 2px; font-weight: 600;">Reference</p>
              <p style="margin: 0; font-size: 24px; font-family: monospace; font-weight: 700; color: #1d4ed8;">${escapeHtml(request.ref)}</p>
              <p style="margin: 8px 0 0; font-size: 12px; color: #64748b;">Source: ${escapeHtml(request.sourceDomain)}</p>
            </div>

            <h2 style="font-size: 16px; color: #1e293b; margin: 0 0 16px; border-bottom: 1px solid #e2e8f0; padding-bottom: 8px;">Customer Details</h2>
            <table style="width: 100%; font-size: 14px; border-collapse: collapse; margin-bottom: 24px;">
              <tr><td style="padding: 6px 0; color: #64748b; width: 140px;">Name</td><td style="padding: 6px 0; font-weight: 600;">${escapeHtml(request.fullName)}</td></tr>
              ${detailRow("Email", request.email)}
              ${detailRow("Phone", request.phone)}
              ${detailRow("Company", request.company)}
            </table>

            <h2 style="font-size: 16px; color: #1e293b; margin: 0 0 16px; border-bottom: 1px solid #e2e8f0; padding-bottom: 8px;">Message</h2>
            <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px; font-size: 14px; color: #334155; white-space: pre-wrap;">${escapeHtml(request.message)}</div>

            <div style="text-align: center; margin-top: 32px;">
              <a href="${portalLink}" style="display: inline-block; background: #0f172a; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 600; font-size: 14px;">View in Admin Portal &rarr;</a>
            </div>
          </div>

          <div style="background: #f8fafc; padding: 16px 24px; border: 1px solid #e2e8f0; border-top: none; border-radius: 0 0 12px 12px; text-align: center;">
            <p style="margin: 0; font-size: 12px; color: #64748b;">Raymond Gray Platform</p>
          </div>
        </div>
      `,
    });

    console.info(`[Email] Admin support notification sent for ${request.ref}`);
  } catch (error) {
    console.error("[Email] Failed to send admin support notification:", error);
  }
}

