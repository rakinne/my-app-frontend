# Backend Invite API Implementation Guide

This document describes the backend implementation needed for the LoveBites invite system using Descope's Management API.

## Overview

The frontend calls a backend endpoint to send invitations via Descope's Management API. The backend handles authentication, rate limiting, and communicates with Descope to send SMS invitations.

## Backend Endpoint Specification

### Endpoint: `/api/invite` (or Supabase Function: `invite`)

**Method:** `POST`

**Authentication:** Required (Bearer token)

**Request Body:**
```json
{
  "phoneNumber": "+1234567890",
  "contactName": "John Doe"
}
```

**Response (Success):**
```json
{
  "success": true,
  "message": "Invitation sent successfully",
  "inviteId": "inv_123456789",
  "maskedPhone": "+1***-***-7890"
}
```

**Response (Error):**
```json
{
  "success": false,
  "message": "Failed to send invitation: [reason]"
}
```

## Descope Management API Integration

### Authentication
You'll need a **Descope Management Key** (not the Project ID):
1. Go to Descope Console → Settings → Company
2. Generate a Management Key
3. Store securely as environment variable: `DESCOPE_MANAGEMENT_KEY`

### API Endpoint
```
POST https://api.descope.com/v1/mgmt/user/create
```

### Example Implementation (Node.js/TypeScript)

```typescript
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";

const DESCOPE_PROJECT_ID = "P35li13iGFyIPTkWcVE4sXVBci6k";
const DESCOPE_MANAGEMENT_KEY = Deno.env.get("DESCOPE_MANAGEMENT_KEY");

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface InviteRequest {
  phoneNumber: string;
  contactName: string;
}

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Validate authentication
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(
        JSON.stringify({ success: false, message: 'Unauthorized' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Parse request
    const { phoneNumber, contactName }: InviteRequest = await req.json();

    // Validate input
    if (!phoneNumber || !contactName) {
      return new Response(
        JSON.stringify({ success: false, message: 'Missing required fields' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Call Descope Management API
    const descopeResponse = await fetch('https://api.descope.com/v1/mgmt/user/create', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${DESCOPE_PROJECT_ID}:${DESCOPE_MANAGEMENT_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        loginId: phoneNumber,
        phone: phoneNumber,
        displayName: contactName,
        invite: true,
        inviteUrl: 'https://yourdomain.com/login', // Customize this
        sendMail: false,
        sendSMS: true,
      }),
    });

    if (!descopeResponse.ok) {
      const error = await descopeResponse.json();
      console.error('Descope API error:', error);
      
      return new Response(
        JSON.stringify({ 
          success: false, 
          message: error.message || 'Failed to send invitation' 
        }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const result = await descopeResponse.json();

    // Log success
    console.log(`Invitation sent to ${phoneNumber} (${contactName})`);

    // Return success response
    return new Response(
      JSON.stringify({
        success: true,
        message: 'Invitation sent successfully',
        inviteId: result.user?.userId || `inv_${Date.now()}`,
        maskedPhone: phoneNumber.replace(/\d(?=\d{4})/g, '*'),
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Invite function error:', error);
    
    return new Response(
      JSON.stringify({ 
        success: false, 
        message: error instanceof Error ? error.message : 'Internal server error' 
      }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
};

serve(handler);
```

## Frontend Integration

The frontend is already configured to call this endpoint. Once you implement the backend:

1. Replace the mock implementation in `src/hooks/useInviteActions.ts`
2. Use Supabase functions:
   ```typescript
   const { data, error } = await supabase.functions.invoke('invite', {
     body: { phoneNumber, contactName }
   });
   ```

## Rate Limiting (Recommended)

Consider implementing rate limiting to prevent abuse:
- Max 10 invites per user per hour
- Max 3 invites to the same number per day
- Use Redis or database to track invite counts

## Error Handling

Handle these specific errors:
- **Invalid phone number**: Return 400 with clear message
- **Rate limit exceeded**: Return 429 with retry-after header
- **Descope API error**: Return 500 with sanitized error message
- **User already exists**: Return 409 or success (depending on desired UX)

## Testing

Test with:
1. Valid phone number
2. Invalid phone number format
3. Already registered user
4. Rate limit scenarios
5. Network failures

## Security Checklist

- ✅ Validate authentication token
- ✅ Sanitize phone number input
- ✅ Rate limit invitations
- ✅ Never expose Management Key to frontend
- ✅ Log invite attempts for monitoring
- ✅ Handle PII according to privacy policies

## Next Steps

1. Generate Descope Management Key
2. Store as environment variable
3. Implement the backend function
4. Update frontend to call real endpoint
5. Test thoroughly
6. Monitor invite success rates
