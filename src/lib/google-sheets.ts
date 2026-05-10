import { google } from "googleapis";

/**
 * Google Sheets sync utility.
 * Appends a new row to the configured Google Sheet when a VehicleBooking is created.
 *
 * Setup requirements:
 * 1. Create a Google Cloud project and enable the Google Sheets API
 * 2. Create a service account and download the JSON key
 * 3. Share your Google Sheet with the service account email
 * 4. Set env vars: GOOGLE_SHEETS_ID, GOOGLE_SERVICE_ACCOUNT_EMAIL, GOOGLE_PRIVATE_KEY
 */

interface BookingRow {
  jobId: string;
  createdAt: string;
  fullName: string;
  whatsappNumber: string;
  email: string;
  location: string;
  vehicleMake: string;
  vehicleModel: string;
  regNumber: string;
  odometer: string;
  serviceType: string;
  description: string;
  preferredDate: string;
  status: string;
  technician: string;
  quotedAmount: string;
  approvedAmount: string;
  invoiceNo: string;
  paymentStatus: string;
  notes: string;
}

function getAuth() {
  const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
  const key = process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, "\n");

  if (!email || !key) {
    return null;
  }

  return new google.auth.JWT({
    email,
    key,
    scopes: ["https://www.googleapis.com/auth/spreadsheets"],
  });
}

/**
 * Append a booking row to the Google Sheet.
 * Silently fails if Google Sheets is not configured (non-blocking).
 */
export async function appendBookingToSheet(booking: BookingRow): Promise<void> {
  const sheetId = process.env.GOOGLE_SHEETS_ID;
  if (!sheetId) {
    console.warn("[Google Sheets] GOOGLE_SHEETS_ID not configured, skipping sync.");
    return;
  }

  const auth = getAuth();
  if (!auth) {
    console.warn("[Google Sheets] Service account not configured, skipping sync.");
    return;
  }

  try {
    const sheets = google.sheets({ version: "v4", auth });

    await sheets.spreadsheets.values.append({
      spreadsheetId: sheetId,
      range: "Jobs!A:T", // Append to the "Jobs" tab
      valueInputOption: "USER_ENTERED",
      requestBody: {
        values: [
          [
            booking.jobId,
            booking.createdAt,
            booking.fullName,
            booking.whatsappNumber,
            booking.email,
            booking.location,
            booking.vehicleMake,
            booking.vehicleModel,
            booking.regNumber,
            booking.odometer,
            booking.serviceType,
            booking.description,
            booking.preferredDate,
            booking.status,
            booking.technician,
            booking.quotedAmount,
            booking.approvedAmount,
            booking.invoiceNo,
            booking.paymentStatus,
            booking.notes,
          ],
        ],
      },
    });

    console.info(`[Google Sheets] Synced booking ${booking.jobId}`);
  } catch (error) {
    // Non-blocking: log but don't throw
    console.error("[Google Sheets] Sync failed:", error);
  }
}

/**
 * Ensure the "Jobs" sheet has headers.
 * Call this once during initial setup.
 */
export async function ensureSheetHeaders(): Promise<void> {
  const sheetId = process.env.GOOGLE_SHEETS_ID;
  const auth = getAuth();
  if (!sheetId || !auth) return;

  try {
    const sheets = google.sheets({ version: "v4", auth });

    const response = await sheets.spreadsheets.values.get({
      spreadsheetId: sheetId,
      range: "Jobs!A1:T1",
    });

    // Only add headers if row 1 is empty
    if (!response.data.values || response.data.values.length === 0) {
      await sheets.spreadsheets.values.update({
        spreadsheetId: sheetId,
        range: "Jobs!A1:T1",
        valueInputOption: "RAW",
        requestBody: {
          values: [
            [
              "JobID",
              "Created At",
              "Full Name",
              "WhatsApp",
              "Email",
              "Location",
              "Vehicle Make",
              "Vehicle Model",
              "Reg Number",
              "Odometer",
              "Service Type",
              "Description",
              "Preferred Date",
              "Status",
              "Technician",
              "Quoted Amount",
              "Approved Amount",
              "Invoice No",
              "Payment Status",
              "Notes",
            ],
          ],
        },
      });
      console.info("[Google Sheets] Headers created.");
    }
  } catch (error) {
    console.error("[Google Sheets] Header setup failed:", error);
  }
}
