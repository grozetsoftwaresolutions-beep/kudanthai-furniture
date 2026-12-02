export function POST() {
  return Response.json(
    {
      error:
        'Enquiries now go directly to the showroom on WhatsApp. Reload the enquiry page to continue.',
    },
    { status: 410 },
  )
}
