import { BirthInput, CityOption } from './types';

export const OFFLINE_CITIES: CityOption[] = [
  // Major Indian cities
  { name: 'New Delhi', admin: 'Delhi', country: 'India', latitude: 28.6139, longitude: 77.209, timezone: 'Asia/Kolkata', source: 'offline' },
  { name: 'Mumbai', admin: 'Maharashtra', country: 'India', latitude: 19.076, longitude: 72.8777, timezone: 'Asia/Kolkata', source: 'offline' },
  { name: 'Bengaluru', admin: 'Karnataka', country: 'India', latitude: 12.9716, longitude: 77.5946, timezone: 'Asia/Kolkata', source: 'offline' },
  { name: 'Kolkata', admin: 'West Bengal', country: 'India', latitude: 22.5726, longitude: 88.3639, timezone: 'Asia/Kolkata', source: 'offline' },
  { name: 'Chennai', admin: 'Tamil Nadu', country: 'India', latitude: 13.0827, longitude: 80.2707, timezone: 'Asia/Kolkata', source: 'offline' },
  { name: 'Hyderabad', admin: 'Telangana', country: 'India', latitude: 17.385, longitude: 78.4867, timezone: 'Asia/Kolkata', source: 'offline' },
  { name: 'Pune', admin: 'Maharashtra', country: 'India', latitude: 18.5204, longitude: 73.8567, timezone: 'Asia/Kolkata', source: 'offline' },
  { name: 'Ahmedabad', admin: 'Gujarat', country: 'India', latitude: 23.0225, longitude: 72.5714, timezone: 'Asia/Kolkata', source: 'offline' },
  { name: 'Jaipur', admin: 'Rajasthan', country: 'India', latitude: 26.9124, longitude: 75.7873, timezone: 'Asia/Kolkata', source: 'offline' },
  { name: 'Surat', admin: 'Gujarat', country: 'India', latitude: 21.1702, longitude: 72.8311, timezone: 'Asia/Kolkata', source: 'offline' },
  { name: 'Lucknow', admin: 'Uttar Pradesh', country: 'India', latitude: 26.8467, longitude: 80.9462, timezone: 'Asia/Kolkata', source: 'offline' },
  { name: 'Varanasi', admin: 'Uttar Pradesh', country: 'India', latitude: 25.3176, longitude: 82.9739, timezone: 'Asia/Kolkata', source: 'offline' },
  { name: 'Ujjain', admin: 'Madhya Pradesh', country: 'India', latitude: 23.1765, longitude: 75.7885, timezone: 'Asia/Kolkata', source: 'offline' },
  { name: 'Patna', admin: 'Bihar', country: 'India', latitude: 25.5941, longitude: 85.1376, timezone: 'Asia/Kolkata', source: 'offline' },
  { name: 'Bhopal', admin: 'Madhya Pradesh', country: 'India', latitude: 23.2599, longitude: 77.4126, timezone: 'Asia/Kolkata', source: 'offline' },
  { name: 'Indore', admin: 'Madhya Pradesh', country: 'India', latitude: 22.7196, longitude: 75.8577, timezone: 'Asia/Kolkata', source: 'offline' },
  { name: 'Kanpur', admin: 'Uttar Pradesh', country: 'India', latitude: 26.4499, longitude: 80.3319, timezone: 'Asia/Kolkata', source: 'offline' },
  { name: 'Nagpur', admin: 'Maharashtra', country: 'India', latitude: 21.1458, longitude: 79.0882, timezone: 'Asia/Kolkata', source: 'offline' },
  { name: 'Chandigarh', admin: 'Chandigarh', country: 'India', latitude: 30.7333, longitude: 76.7794, timezone: 'Asia/Kolkata', source: 'offline' },
  { name: 'Amritsar', admin: 'Punjab', country: 'India', latitude: 31.634, longitude: 74.8723, timezone: 'Asia/Kolkata', source: 'offline' },
  { name: 'Ludhiana', admin: 'Punjab', country: 'India', latitude: 30.901, longitude: 75.8573, timezone: 'Asia/Kolkata', source: 'offline' },
  { name: 'Agra', admin: 'Uttar Pradesh', country: 'India', latitude: 27.1767, longitude: 78.0081, timezone: 'Asia/Kolkata', source: 'offline' },
  { name: 'Prayagraj', admin: 'Uttar Pradesh', country: 'India', latitude: 25.4358, longitude: 81.8463, timezone: 'Asia/Kolkata', source: 'offline' },
  { name: 'Ayodhya', admin: 'Uttar Pradesh', country: 'India', latitude: 26.7922, longitude: 82.1998, timezone: 'Asia/Kolkata', source: 'offline' },
  { name: 'Haridwar', admin: 'Uttarakhand', country: 'India', latitude: 29.9457, longitude: 78.1642, timezone: 'Asia/Kolkata', source: 'offline' },
  { name: 'Rishikesh', admin: 'Uttarakhand', country: 'India', latitude: 30.0869, longitude: 78.2676, timezone: 'Asia/Kolkata', source: 'offline' },
  { name: 'Dehradun', admin: 'Uttarakhand', country: 'India', latitude: 30.3165, longitude: 78.0322, timezone: 'Asia/Kolkata', source: 'offline' },
  { name: 'Shimla', admin: 'Himachal Pradesh', country: 'India', latitude: 31.1048, longitude: 77.1734, timezone: 'Asia/Kolkata', source: 'offline' },
  { name: 'Srinagar', admin: 'Jammu and Kashmir', country: 'India', latitude: 34.0837, longitude: 74.7973, timezone: 'Asia/Kolkata', source: 'offline' },
  { name: 'Guwahati', admin: 'Assam', country: 'India', latitude: 26.1445, longitude: 91.7362, timezone: 'Asia/Kolkata', source: 'offline' },
  { name: 'Bhubaneswar', admin: 'Odisha', country: 'India', latitude: 20.2961, longitude: 85.8245, timezone: 'Asia/Kolkata', source: 'offline' },
  { name: 'Puri', admin: 'Odisha', country: 'India', latitude: 19.8135, longitude: 85.8312, timezone: 'Asia/Kolkata', source: 'offline' },
  { name: 'Ranchi', admin: 'Jharkhand', country: 'India', latitude: 23.3441, longitude: 85.3096, timezone: 'Asia/Kolkata', source: 'offline' },
  { name: 'Raipur', admin: 'Chhattisgarh', country: 'India', latitude: 21.2514, longitude: 81.6296, timezone: 'Asia/Kolkata', source: 'offline' },
  { name: 'Jodhpur', admin: 'Rajasthan', country: 'India', latitude: 26.2389, longitude: 73.0243, timezone: 'Asia/Kolkata', source: 'offline' },
  { name: 'Udaipur', admin: 'Rajasthan', country: 'India', latitude: 24.5854, longitude: 73.7125, timezone: 'Asia/Kolkata', source: 'offline' },
  { name: 'Vadodara', admin: 'Gujarat', country: 'India', latitude: 22.3072, longitude: 73.1812, timezone: 'Asia/Kolkata', source: 'offline' },
  { name: 'Rajkot', admin: 'Gujarat', country: 'India', latitude: 22.3039, longitude: 70.8022, timezone: 'Asia/Kolkata', source: 'offline' },
  { name: 'Nashik', admin: 'Maharashtra', country: 'India', latitude: 19.9975, longitude: 73.7898, timezone: 'Asia/Kolkata', source: 'offline' },
  { name: 'Visakhapatnam', admin: 'Andhra Pradesh', country: 'India', latitude: 17.6868, longitude: 83.2185, timezone: 'Asia/Kolkata', source: 'offline' },
  { name: 'Vijayawada', admin: 'Andhra Pradesh', country: 'India', latitude: 16.5062, longitude: 80.648, timezone: 'Asia/Kolkata', source: 'offline' },
  { name: 'Kochi', admin: 'Kerala', country: 'India', latitude: 9.9312, longitude: 76.2673, timezone: 'Asia/Kolkata', source: 'offline' },
  { name: 'Thiruvananthapuram', admin: 'Kerala', country: 'India', latitude: 8.5241, longitude: 76.9366, timezone: 'Asia/Kolkata', source: 'offline' },
  { name: 'Coimbatore', admin: 'Tamil Nadu', country: 'India', latitude: 11.0168, longitude: 76.9558, timezone: 'Asia/Kolkata', source: 'offline' },
  { name: 'Madurai', admin: 'Tamil Nadu', country: 'India', latitude: 9.9252, longitude: 78.1198, timezone: 'Asia/Kolkata', source: 'offline' },
  { name: 'Mysuru', admin: 'Karnataka', country: 'India', latitude: 12.2958, longitude: 76.6394, timezone: 'Asia/Kolkata', source: 'offline' },
  { name: 'Mangaluru', admin: 'Karnataka', country: 'India', latitude: 12.9141, longitude: 74.856, timezone: 'Asia/Kolkata', source: 'offline' },
  { name: 'Panaji', admin: 'Goa', country: 'India', latitude: 15.4909, longitude: 73.8278, timezone: 'Asia/Kolkata', source: 'offline' },
  { name: 'Noida', admin: 'Uttar Pradesh', country: 'India', latitude: 28.5355, longitude: 77.391, timezone: 'Asia/Kolkata', source: 'offline' },
  { name: 'Gurugram', admin: 'Haryana', country: 'India', latitude: 28.4595, longitude: 77.0266, timezone: 'Asia/Kolkata', source: 'offline' },
  { name: 'Mathura', admin: 'Uttar Pradesh', country: 'India', latitude: 27.4924, longitude: 77.6737, timezone: 'Asia/Kolkata', source: 'offline' },
  { name: 'Vrindavan', admin: 'Uttar Pradesh', country: 'India', latitude: 27.5806, longitude: 77.697, timezone: 'Asia/Kolkata', source: 'offline' },
  // South Asia & global major cities
  { name: 'Kathmandu', admin: 'Bagmati', country: 'Nepal', latitude: 27.7172, longitude: 85.324, timezone: 'Asia/Kathmandu', source: 'offline' },
  { name: 'Colombo', admin: 'Western', country: 'Sri Lanka', latitude: 6.9271, longitude: 79.8612, timezone: 'Asia/Colombo', source: 'offline' },
  { name: 'Dhaka', admin: 'Dhaka', country: 'Bangladesh', latitude: 23.8103, longitude: 90.4125, timezone: 'Asia/Dhaka', source: 'offline' },
  { name: 'Karachi', admin: 'Sindh', country: 'Pakistan', latitude: 24.8607, longitude: 67.0011, timezone: 'Asia/Karachi', source: 'offline' },
  { name: 'Lahore', admin: 'Punjab', country: 'Pakistan', latitude: 31.5204, longitude: 74.3587, timezone: 'Asia/Karachi', source: 'offline' },
  { name: 'London', admin: 'England', country: 'United Kingdom', latitude: 51.5072, longitude: -0.1276, timezone: 'Europe/London', source: 'offline' },
  { name: 'New York', admin: 'New York', country: 'United States', latitude: 40.7128, longitude: -74.006, timezone: 'America/New_York', source: 'offline' },
  { name: 'San Francisco', admin: 'California', country: 'United States', latitude: 37.7749, longitude: -122.4194, timezone: 'America/Los_Angeles', source: 'offline' },
  { name: 'Los Angeles', admin: 'California', country: 'United States', latitude: 34.0522, longitude: -118.2437, timezone: 'America/Los_Angeles', source: 'offline' },
  { name: 'Chicago', admin: 'Illinois', country: 'United States', latitude: 41.8781, longitude: -87.6298, timezone: 'America/Chicago', source: 'offline' },
  { name: 'Toronto', admin: 'Ontario', country: 'Canada', latitude: 43.6532, longitude: -79.3832, timezone: 'America/Toronto', source: 'offline' },
  { name: 'Vancouver', admin: 'British Columbia', country: 'Canada', latitude: 49.2827, longitude: -123.1207, timezone: 'America/Vancouver', source: 'offline' },
  { name: 'Dubai', admin: 'Dubai', country: 'UAE', latitude: 25.2048, longitude: 55.2708, timezone: 'Asia/Dubai', source: 'offline' },
  { name: 'Singapore', admin: 'Central', country: 'Singapore', latitude: 1.3521, longitude: 103.8198, timezone: 'Asia/Singapore', source: 'offline' },
  { name: 'Tokyo', admin: 'Tokyo', country: 'Japan', latitude: 35.6762, longitude: 139.6503, timezone: 'Asia/Tokyo', source: 'offline' },
  { name: 'Sydney', admin: 'New South Wales', country: 'Australia', latitude: -33.8688, longitude: 151.2093, timezone: 'Australia/Sydney', source: 'offline' },
  { name: 'Melbourne', admin: 'Victoria', country: 'Australia', latitude: -37.8136, longitude: 144.9631, timezone: 'Australia/Melbourne', source: 'offline' },
  { name: 'Paris', admin: 'Île-de-France', country: 'France', latitude: 48.8566, longitude: 2.3522, timezone: 'Europe/Paris', source: 'offline' },
  { name: 'Berlin', admin: 'Berlin', country: 'Germany', latitude: 52.52, longitude: 13.405, timezone: 'Europe/Berlin', source: 'offline' },
  { name: 'Zurich', admin: 'Zurich', country: 'Switzerland', latitude: 47.3769, longitude: 8.5417, timezone: 'Europe/Zurich', source: 'offline' },
  { name: 'Amsterdam', admin: 'North Holland', country: 'Netherlands', latitude: 52.3676, longitude: 4.9041, timezone: 'Europe/Amsterdam', source: 'offline' },
  { name: 'Bangkok', admin: 'Bangkok', country: 'Thailand', latitude: 13.7563, longitude: 100.5018, timezone: 'Asia/Bangkok', source: 'offline' },
  { name: 'Bali (Denpasar)', admin: 'Bali', country: 'Indonesia', latitude: -8.6705, longitude: 115.2126, timezone: 'Asia/Makassar', source: 'offline' },
  { name: 'Kuala Lumpur', admin: 'Federal Territory', country: 'Malaysia', latitude: 3.139, longitude: 101.6869, timezone: 'Asia/Kuala_Lumpur', source: 'offline' },
  { name: 'Cape Town', admin: 'Western Cape', country: 'South Africa', latitude: -33.9249, longitude: 18.4241, timezone: 'Africa/Johannesburg', source: 'offline' },
  { name: 'São Paulo', admin: 'São Paulo', country: 'Brazil', latitude: -23.5505, longitude: -46.6333, timezone: 'America/Sao_Paulo', source: 'offline' },
  { name: 'Auckland', admin: 'Auckland', country: 'New Zealand', latitude: -36.8509, longitude: 174.7645, timezone: 'Pacific/Auckland', source: 'offline' },
];

export function formatCityLabel(city: CityOption): string {
  const parts = [city.name];
  if (city.admin && city.admin.toLowerCase() !== city.name.toLowerCase()) {
    parts.push(city.admin);
  }
  parts.push(city.country);
  return parts.join(', ');
}

export function searchOfflineCities(query: string, limit = 8): CityOption[] {
  const q = query.trim().toLowerCase();
  if (!q) return OFFLINE_CITIES.slice(0, limit);
  const scored = OFFLINE_CITIES.map((city) => {
    const name = city.name.toLowerCase();
    const admin = (city.admin ?? '').toLowerCase();
    const country = city.country.toLowerCase();
    let score = 0;
    if (name.startsWith(q)) score = 100;
    else if (name.includes(q)) score = 70;
    else if (admin.startsWith(q)) score = 45;
    else if (country.startsWith(q)) score = 30;
    else if (admin.includes(q) || country.includes(q)) score = 15;
    return { city, score };
  })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || a.city.name.localeCompare(b.city.name));

  return scored.slice(0, limit).map((e) => e.city);
}

export const SAMPLE_CHARTS: Array<{ label: string; subtitle: string; input: BirthInput }> = [
  {
    label: 'India (1947)',
    subtitle: '5-planet Cancer stellium test',
    input: {
      name: 'India Independence',
      dob: '1947-08-15',
      time: '00:00:00',
      place: 'New Delhi, Delhi, India',
      latitude: 28.6139,
      longitude: 77.209,
      timezone: 'Asia/Kolkata',
      ayanamsa: 'lahiri',
      nodeMode: 'true',
      includeOuter: true,
    },
  },
  {
    label: 'Swami Vivekananda',
    subtitle: '12 Jan 1863 · Kolkata',
    input: {
      name: 'Swami Vivekananda',
      dob: '1863-01-12',
      time: '06:33:00',
      place: 'Kolkata, West Bengal, India',
      latitude: 22.5726,
      longitude: 88.3639,
      timezone: 'Asia/Kolkata',
      ayanamsa: 'lahiri',
      nodeMode: 'mean',
      includeOuter: false,
    },
  },
  {
    label: 'New Millennium',
    subtitle: '1 Jan 2000 · Mumbai',
    input: {
      name: 'Millennium Sample',
      dob: '2000-01-01',
      time: '09:30:00',
      place: 'Mumbai, Maharashtra, India',
      latitude: 19.076,
      longitude: 72.8777,
      timezone: 'Asia/Kolkata',
      ayanamsa: 'lahiri',
      nodeMode: 'true',
      includeOuter: true,
    },
  },
];
