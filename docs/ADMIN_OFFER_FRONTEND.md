# Admin Offer Creation - Frontend Guide (Hinglish)

Ye document explain karta hai ki Admin Panel ke frontend mein **Create Offer Form** kaise banana hai, kaunse fields kab dikhane hain, backend ko kya payload bhejna hai, aur offer ko activate kaise karna hai.

## 1. Complete API Flow

Offer create karne ke liye:

```http
POST /api/v1/admin/offers
Authorization: Bearer <admin-access-token>
Content-Type: application/json
```

Naya offer hamesha `DRAFT` status mein create hota hai. Create request ke andar `status` bhejne ki zarurat nahi hai.

Offer review karne ke baad activate karein:

```http
POST /api/v1/admin/offers/{offerId}/activate
Authorization: Bearer <admin-access-token>
```

Offer ko temporarily band karne ke liye:

```http
POST /api/v1/admin/offers/{offerId}/pause
Authorization: Bearer <admin-access-token>
```

Important: Abhi sirf `PERCENTAGE` aur `FLAT` discount types activate aur redeem ho sakte hain.

---

## 2. Form Section: Basic Information

Frontend mein ye fields sabhi offer types ke liye dikhayein:

| UI Label | API Field | Required | Validation |
|---|---|---:|---|
| Offer Name | `name` | Yes | 2-150 characters |
| Coupon Code | `couponCode` | Yes | 3-50 characters |
| Description | `description` | No | Maximum 2,000 characters |
| Banner Text | `bannerText` | No | Maximum 250 characters |
| Terms & Conditions | `termsAndConditions` | No | Maximum 5,000 characters |

Coupon Code mein sirf letters, numbers, `_` aur `-` allowed hain. Backend coupon ko uppercase mein save karta hai.

Example:

```text
Frontend input:  stay-15
Database value: STAY-15
```

Coupon Code unique hona chahiye. Same code dobara create karne par conflict/database error aayega.

---

## 3. Form Section: Discount Configuration

### Discount Type dropdown

Abhi frontend dropdown mein sirf ye options dikhayein:

```text
PERCENTAGE
FLAT
```

Backend mein aur types available hain, lekin unka fulfilment flow ready nahi hai:

```text
FREEBIE
CASHBACK
CREDIT
STARTING_PRICE
SPECIAL_PRICE
TRAVEL_CREDIT
```

In types ko create kiya ja sakta hai, lekin activate nahi kiya ja sakta. Isliye current frontend form mein inhe hide rakhein.

### PERCENTAGE select hone par

Show:

- Discount Percentage
- Maximum Discount (optional)

Example UI values:

```text
Discount Percentage: 15
Maximum Discount: Rs. 2,000
```

Backend payload:

```json
{
  "discountType": "PERCENTAGE",
  "discountValue": 15,
  "maxDiscountInPaise": 200000
}
```

Rules:

- Percentage integer hona chahiye.
- Minimum `1`, maximum `100`.
- Maximum discount optional hai.

### FLAT select hone par

Show:

- Flat Discount Amount

Hide aur clear:

- Maximum Discount

Example UI value:

```text
Flat Discount: Rs. 500
```

Backend payload:

```json
{
  "discountType": "FLAT",
  "discountValue": 50000,
  "maxDiscountInPaise": null
}
```

### Rupees ko Paise mein convert karna

Frontend user se rupees mein amount le aur API ko paise mein bheje:

```js
const amountInPaise = Math.round(Number(amountInRupees) * 100);
```

Examples:

```text
Rs. 500   = 50000 paise
Rs. 2,000 = 200000 paise
Rs. 5,000 = 500000 paise
```

---

## 4. Form Section: Offer Applicable To

Field:

```text
applicableTo
```

Dropdown options:

```text
PROPERTY
PACKAGE
BOTH
```

Is selection ke according niche ke fields show/hide honge.

---

## 5. Common Eligibility Fields

Ye fields sabhi applicable types ke liye use ho sakte hain:

| UI Label | API Field | Required | Meaning |
|---|---|---:|---|
| Minimum Booking Amount | `minimumBookingInPaise` | No | Minimum cart/booking amount |
| Minimum Guests | `minimumGuests` | No | Minimum travellers/guests |
| Advance Booking Days | `advanceBookingDays` | No | Kitne din pehle booking honi chahiye |
| Destinations | `destinations` | No | Selected cities/destinations only |
| Customer Type | `customerType` | No | `ALL`, `NEW`, `EXISTING` |
| Eligibility Text | `eligibilityText` | No | Admin/frontend reference text |

Example:

```json
{
  "minimumBookingInPaise": 500000,
  "minimumGuests": 2,
  "advanceBookingDays": 7,
  "destinations": ["Goa", "Manali"]
}
```

Meaning:

- Booking minimum Rs. 5,000 ki honi chahiye.
- Minimum 2 guests hone chahiye.
- Booking kam se kam 7 days advance honi chahiye.
- Offer sirf Goa aur Manali par lagega.

Empty `destinations: []` ka meaning hai ki destination restriction nahi hai.

---

## 6. Customer Eligibility

### Customer Type dropdown

```text
ALL
NEW
EXISTING
```

Meaning:

- `ALL`: Sabhi customers coupon use kar sakte hain.
- `NEW`: Jiski previous eligible booking nahi hai.
- `EXISTING`: Jiski kam se kam ek previous eligible booking hai.

Default:

```json
{
  "customerType": "ALL"
}
```

### Customer Segment

`customerSegment` database mein store hota hai, lekin abhi automatically enforce nahi hota. Isliye frontend mein is field ko filhaal hide rakhein.

---

## 7. PROPERTY Select Hone Par

Show these fields:

- Minimum Stay Nights
- Property Types
- Select Specific Properties
- Minimum Booking Amount
- Minimum Guests
- Advance Booking Days
- Destinations

Hide and clear:

- Package Types
- Package IDs

### Minimum Stay Nights

Field:

```text
minimumStayNights
```

Example:

```json
{
  "minimumStayNights": 3
}
```

Meaning: Coupon tabhi lagega jab customer kam se kam 3 nights ki property booking karega.

```text
2 nights = Coupon reject
3 nights = Coupon valid
5 nights = Coupon valid
```

### Property Types

Multi-select options:

```text
HOTEL
VILLA
HOMESTAY
STUDIO
RESORT
GUEST_HOUSE
```

Example:

```json
{
  "propertyTypes": ["HOTEL", "VILLA", "RESORT"]
}
```

Empty array ka meaning hai all property types:

```json
{
  "propertyTypes": []
}
```

### Specific Properties

Field:

```text
propertyIds
```

Admin selected properties:

```json
{
  "propertyIds": ["property-id-1", "property-id-2"]
}
```

Empty array ka meaning hai all matching properties:

```json
{
  "propertyIds": []
}
```

---

## 8. PACKAGE Select Hone Par

Show these fields:

- Package Types
- Select Specific Packages
- Minimum Booking Amount
- Minimum Guests
- Advance Booking Days
- Destinations

Hide and clear:

- Minimum Stay Nights
- Property Types
- Property IDs

### Package Types

Multi-select options:

```text
HONEYMOON
FAMILY
HOLIDAY
COUPLE
SOLO
GROUP
ADVENTURE
RELIGIOUS
BEACH
HILL_STATION
WILDLIFE
CULTURAL
CORPORATE
NATURE
WATERACTIVITY
OTHER
```

Example:

```json
{
  "packageTypes": ["FAMILY", "HONEYMOON"]
}
```

### Specific Packages

```json
{
  "packageIds": ["package-id-1", "package-id-2"]
}
```

Empty `packageIds: []` means all matching packages.

Important current limitation: Package offers create aur validate ho sakte hain, lekin `/client/package-bookings` checkout mein coupon deduction abhi connected nahi hai. Property booking coupon redemption fully connected hai.

---

## 9. BOTH Select Hone Par

Show common fields:

- Minimum Booking Amount
- Minimum Guests
- Advance Booking Days
- Destinations
- Package Types and Package IDs
- Property Types and Property IDs

Hide and clear:

- Minimum Stay Nights

Reason: Package validation mein abhi nights calculate nahi hote. `BOTH` offer mein `minimumStayNights` set karne par package side coupon fail ho jayega.

---

## 10. Validity Period

Required fields:

| UI Label | API Field |
|---|---|
| Start Date & Time | `validFrom` |
| End Date & Time | `validTo` |

Recommended payload:

```json
{
  "validFrom": "2026-12-10T00:00:00.000Z",
  "validTo": "2026-12-31T23:59:59.999Z"
}
```

Rules:

- `validTo` must be greater than `validFrom`.
- Frontend timezone ko UTC ISO string mein convert karke bheje.
- End date select karte waqt us date ka end-of-day bhejna better hai.

Sirf `2026-12-31` bhejne par backend usse `2026-12-31T00:00:00.000Z` banata hai, yani offer us date ke start mein expire ho sakta hai.

---

## 11. Usage Limits

| UI Label | API Field | Required | Meaning |
|---|---|---:|---|
| Total Usage Limit | `usageLimit` | No | Sab customers mila kar maximum uses |
| Per Customer Limit | `perCustomerLimit` | No | Ek customer kitni baar use kar sakta hai |

Example:

```json
{
  "usageLimit": 100,
  "perCustomerLimit": 1
}
```

Meaning:

- Coupon total 100 times redeem ho sakta hai.
- Ek customer maximum 1 baar use kar sakta hai.

Unlimited total usage:

```json
{
  "usageLimit": null,
  "perCustomerLimit": 1
}
```

---

## 12. Conditional Field Clearing

Sirf field hide karna enough nahi hai. Purani value form state se clear bhi karni hogi, warna hidden stale value API payload mein chali jayegi.

```js
function normalizeOfferForm(form) {
  const payload = { ...form };

  if (payload.applicableTo === 'PROPERTY') {
    payload.packageTypes = [];
    payload.packageIds = [];
  }

  if (payload.applicableTo === 'PACKAGE') {
    payload.minimumStayNights = null;
    payload.propertyTypes = [];
    payload.propertyIds = [];
  }

  if (payload.applicableTo === 'BOTH') {
    payload.minimumStayNights = null;
  }

  if (payload.discountType === 'FLAT') {
    payload.maxDiscountInPaise = null;
  }

  return payload;
}
```

---

## 13. Complete PROPERTY Offer Payload

```json
{
  "name": "Stay 3 Nights and Save 15%",
  "couponCode": "STAY15",
  "description": "Save 15% when you stay for at least three nights.",
  "bannerText": "15% OFF ON 3+ NIGHTS",
  "termsAndConditions": "Valid on selected properties. Maximum discount Rs. 2,000.",

  "discountType": "PERCENTAGE",
  "discountValue": 15,
  "maxDiscountInPaise": 200000,
  "benefitText": null,

  "applicableTo": "PROPERTY",
  "customerType": "ALL",
  "customerSegment": null,
  "eligibilityText": "Minimum three-night property booking.",

  "minimumBookingInPaise": 500000,
  "minimumStayNights": 3,
  "minimumGuests": 2,
  "advanceBookingDays": 7,

  "destinations": ["Goa", "Manali"],
  "propertyTypes": ["HOTEL", "VILLA", "RESORT"],
  "propertyIds": [],
  "packageTypes": [],
  "packageIds": [],

  "validFrom": "2026-12-10T00:00:00.000Z",
  "validTo": "2026-12-31T23:59:59.999Z",

  "usageLimit": 100,
  "perCustomerLimit": 1
}
```

---

## 14. Complete FLAT Property Offer Payload

```json
{
  "name": "Flat Rs. 500 Off",
  "couponCode": "FLAT500",
  "description": "Get flat Rs. 500 off on eligible property bookings.",
  "bannerText": "FLAT Rs. 500 OFF",
  "termsAndConditions": "Minimum booking amount Rs. 3,000.",

  "discountType": "FLAT",
  "discountValue": 50000,
  "maxDiscountInPaise": null,
  "benefitText": null,

  "applicableTo": "PROPERTY",
  "customerType": "ALL",
  "customerSegment": null,
  "eligibilityText": "Minimum booking amount Rs. 3,000.",

  "minimumBookingInPaise": 300000,
  "minimumStayNights": null,
  "minimumGuests": null,
  "advanceBookingDays": null,

  "destinations": [],
  "propertyTypes": [],
  "propertyIds": [],
  "packageTypes": [],
  "packageIds": [],

  "validFrom": "2026-12-10T00:00:00.000Z",
  "validTo": "2026-12-31T23:59:59.999Z",

  "usageLimit": null,
  "perCustomerLimit": 1
}
```

---

## 15. Recommended Frontend Form Layout

Form ko steps ya accordion sections mein divide kar sakte hain:

```text
1. Basic Information
2. Discount Configuration
3. Applicable Products
4. Customer Eligibility
5. Booking Conditions
6. Validity Period
7. Usage Limits
8. Review & Create Draft
```

Create button label:

```text
Create Draft Offer
```

Create hone ke baad review page par buttons:

```text
Edit Offer
Activate Offer
Delete Offer
```

Active offer ke liye:

```text
Pause Offer
```

---

## 16. Frontend Validation Summary

Submit se pehle frontend validate kare:

- Offer name required hai.
- Coupon code required aur valid format mein hai.
- Discount type selected hai.
- Percentage `1-100` ke beech hai.
- Flat discount positive amount hai.
- Applicable type selected hai.
- `validTo` later than `validFrom` hai.
- Usage limits positive integers hain.
- Property offer ke payload mein package-only fields clear hain.
- Package offer ke payload mein property-only fields clear hain.
- `PACKAGE` aur `BOTH` ke liye `minimumStayNights` clear hai.
- Rupee amounts paise mein convert hue hain.

Backend validation ko hamesha final source of truth maana jayega, even when frontend validation exists.

