import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { rateLimit } from '@/lib/rate-limit';
import { sendAdminInquiryNotification } from '@/lib/email';
import { z } from 'zod';

const MIN_SUBMIT_TIME_MS = 2000; // Safety throttling

const publicDiscoverySchema = z.object({
  name: z.string().min(1).max(200),
  email: z.string().email(),
  phone: z.string().optional(),
  message: z.string().max(5000).optional(),
  companyName: z.string().optional(),
  services: z.union([z.string(), z.array(z.string())]).optional(),
  // Pass through additional fields used by the composite message builder
  role: z.string().optional(),
  org: z.string().min(1).max(500),
  sector: z.string().optional(),
  location: z.string().min(1).max(500),
  prop_type: z.string().optional(),
  area: z.string().optional(),
  headcount: z.string().optional(),
  brief: z.string().optional(),
  target_date: z.string().optional(),
  urgency: z.string().optional(),
  formLoadedAt: z.number().optional(),
});

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim()
    ?? request.headers.get("x-real-ip")
    ?? "unknown";
  
  const { success } = rateLimit(`public-discovery:${ip}`, { max: 3 });
  if (!success) {
    return NextResponse.json({ error: "Too many requests. Please try again later." }, { status: 429 });
  }

  try {
    const body = await request.json();

    const parseResult = publicDiscoverySchema.safeParse(body);
    if (!parseResult.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parseResult.error.format() },
        { status: 400 }
      );
    }

    const {
      name, email, phone, role, org, sector,
      location, prop_type, area, headcount,
      services, brief, target_date, urgency,
      formLoadedAt
    } = parseResult.data;

    // Timing check: prevent instant bot spam
    const loadedAt = Number(formLoadedAt);
    if (loadedAt && (Date.now() - loadedAt < MIN_SUBMIT_TIME_MS)) {
      // Silent pass to mislead bot
      return NextResponse.json({ success: true, data: { id: 'fake-bot-drop' } }, { status: 200 });
    }

    // Compile structured markdown message for back-office rendering
    const servicesFormatted = Array.isArray(services) && services.length > 0 
      ? services.map((s: string) => `- ${s.toUpperCase()}`).join("\n")
      : "No specific services selected";

    const compositeMessage = `
# PRE-MOBILISATION INQUIRY

### A. ABOUT THE CONTACT
- **Role/Title:** ${role || 'Not Specified'}
- **Organisation:** ${org}
- **Sector:** ${sector || 'Not Specified'}

### B. THE PROPERTY
- **Site Location:** ${location}
- **Property Type:** ${prop_type || 'Not Specified'}
- **Floor Area:** ${area ? `${area} sqm` : 'Not Provided'}
- **Site Headcount:** ${headcount || 'Not Provided'}

### C. THE BRIEF
**Services Selected:**
${servicesFormatted}

**Client Brief:**
${brief || 'No additional description provided.'}

### D. TIMELINE
- **Target Start Date:** ${target_date || 'Flexible'}
- **Urgency Tiers:** ${urgency || 'Not Specified'}
`.trim();

    // 1. Create the Inquiry in the core Database
    const newInquiry = await prisma.inquiry.create({
      data: {
        name,
        email,
        phone: phone || null,
        address: location, // Mapping specific site location to default address field
        message: compositeMessage,
        status: 'PENDING', // Implicit default but explicitly locked
      },
    });

    // 2. Trigger immediate non-blocking admin notifications
    sendAdminInquiryNotification({
      name,
      email,
      phone: phone || '',
      address: location,
      serviceType: 'PRE-MOBILISATION / DISCOVERY',
      message: `New Multi-Step Pre-Mobilisation Lead submitted via Discovery Portal. Ref ID: ${newInquiry.id}.\n\nOrganisation: ${org}\nUrgency: ${urgency || 'Unknown'}`
    }).catch(err => console.error("[PublicDiscovery] Notification Dispatch Failed:", err));

    // Generate nice sequential looking reference for confirmation UI
    const confirmationRef = `RG-PM-${2000 + newInquiry.id}`;

    return NextResponse.json({ 
      success: true, 
      data: { 
        id: newInquiry.id,
        ref: confirmationRef
      } 
    }, { status: 200 });

  } catch (error) {
    console.error("[PublicDiscovery API Error]", error);
    return NextResponse.json(
      { error: 'Critical system fault preventing Inquiry registration.' },
      { status: 500 }
    );
  }
}
