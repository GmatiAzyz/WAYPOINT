require("dotenv").config();

const mongoose = require("mongoose");
const User = require("./models/User");
const Listing = require("./models/Listing");

const DEMO_PREFIX = "waypoint_demo_";
const DEMO_EMAIL_DOMAIN = "@waypoint.test";
const DEMO_MARKER = "WAYPOINT_DEMO_SEED_V2";
const DEMO_PASSWORD = "WaypointDemo2026!";
const DEMO_DATE_OF_BIRTH = new Date("1995-05-15T00:00:00.000Z");

const cities = {
  Tunis: { lat: 36.8065, lng: 10.1815 },
  Sousse: { lat: 35.8256, lng: 10.6369 },
  Nabeul: { lat: 36.4513, lng: 10.7357 },
  Sfax: { lat: 34.7406, lng: 10.7603 },
  Monastir: { lat: 35.7643, lng: 10.8113 },
  Ariana: { lat: 36.8625, lng: 10.1956 },
  Hammamet: { lat: 36.4, lng: 10.6167 },
};

const providers = [
  { firstName: "Ahmed", lastName: "Ben Ali", rating: 4.9, totalReviews: 84, completedTrips: 126, vehicle: "Peugeot 308 - 2022", vehicleType: "Car" },
  { firstName: "Yassine", lastName: "Trabelsi", rating: 4.7, totalReviews: 51, completedTrips: 73, vehicle: "Volkswagen Golf 7", vehicleType: "Car" },
  { firstName: "Mohamed", lastName: "Gharbi", rating: 5.0, totalReviews: 32, completedTrips: 48, vehicle: "Hyundai i20", vehicleType: "Car" },
  { firstName: "Omar", lastName: "Mansouri", rating: 4.6, totalReviews: 27, completedTrips: 39, vehicle: "Renault Clio 5", vehicleType: "Car" },
  { firstName: "Karim", lastName: "Jaziri", rating: 4.8, totalReviews: 65, completedTrips: 91, vehicle: "Dacia Logan", vehicleType: "Car" },
  { firstName: "Sami", lastName: "Haddad", rating: 4.5, totalReviews: 19, completedTrips: 28, vehicle: "Citroën C-Elysée", vehicleType: "Car" },
  { firstName: "Amine", lastName: "Khalfallah", rating: 4.9, totalReviews: 103, completedTrips: 158, vehicle: "Skoda Octavia", vehicleType: "Car" },
  { firstName: "Fares", lastName: "Saidi", rating: 4.4, totalReviews: 14, completedTrips: 21, vehicle: "Fiat Tipo", vehicleType: "Car" },
  { firstName: "Nader", lastName: "Bouazizi", rating: 4.8, totalReviews: 44, completedTrips: 67, vehicle: "Toyota Corolla", vehicleType: "Car" },
  { firstName: "Wassim", lastName: "Kacem", rating: 4.7, totalReviews: 38, completedTrips: 56, vehicle: "Renault Megane", vehicleType: "Car" },
];

// Each provider receives two routes. Departure offsets remain future dates.
const rides = [
  { provider: 0, origin: "Tunis", destination: "Sousse", day: 1, time: "07:00", price: 22, seats: 3, duration: 110 },
  { provider: 0, origin: "Sousse", destination: "Tunis", day: 4, time: "17:30", price: 24, seats: 2, duration: 110 },
  { provider: 1, origin: "Tunis", destination: "Nabeul", day: 2, time: "08:15", price: 14, seats: 3, duration: 70 },
  { provider: 1, origin: "Nabeul", destination: "Tunis", day: 5, time: "18:00", price: 15, seats: 4, duration: 70 },
  { provider: 2, origin: "Tunis", destination: "Sfax", day: 1, time: "06:30", price: 38, seats: 3, duration: 210 },
  { provider: 2, origin: "Sfax", destination: "Tunis", day: 6, time: "16:00", price: 40, seats: 2, duration: 210 },
  { provider: 3, origin: "Sousse", destination: "Monastir", day: 3, time: "09:00", price: 8, seats: 3, duration: 35 },
  { provider: 3, origin: "Monastir", destination: "Sousse", day: 6, time: "19:15", price: 9, seats: 4, duration: 35 },
  { provider: 4, origin: "Ariana", destination: "Hammamet", day: 2, time: "07:45", price: 16, seats: 2, duration: 75 },
  { provider: 4, origin: "Hammamet", destination: "Ariana", day: 5, time: "17:00", price: 17, seats: 3, duration: 75 },
  { provider: 5, origin: "Tunis", destination: "Sousse", day: 3, time: "10:30", price: 23, seats: 4, duration: 110 },
  { provider: 5, origin: "Sousse", destination: "Tunis", day: 7, time: "20:00", price: 25, seats: 3, duration: 110 },
  { provider: 6, origin: "Tunis", destination: "Nabeul", day: 4, time: "12:00", price: 15, seats: 3, duration: 70 },
  { provider: 6, origin: "Nabeul", destination: "Tunis", day: 7, time: "08:30", price: 14, seats: 2, duration: 70 },
  { provider: 7, origin: "Tunis", destination: "Sfax", day: 2, time: "14:00", price: 39, seats: 4, duration: 210 },
  { provider: 7, origin: "Sfax", destination: "Tunis", day: 5, time: "07:30", price: 38, seats: 3, duration: 210 },
  { provider: 8, origin: "Sousse", destination: "Monastir", day: 4, time: "16:30", price: 9, seats: 2, duration: 35 },
  { provider: 8, origin: "Monastir", destination: "Sousse", day: 7, time: "11:00", price: 8, seats: 3, duration: 35 },
  { provider: 9, origin: "Ariana", destination: "Hammamet", day: 1, time: "09:30", price: 17, seats: 4, duration: 75 },
  { provider: 9, origin: "Hammamet", destination: "Ariana", day: 6, time: "18:30", price: 16, seats: 3, duration: 75 },
];

function demoIdentity(index) {
  const number = index + 1;
  return {
    userName: `${DEMO_PREFIX}${number}`,
    email: `${DEMO_PREFIX}${number}${DEMO_EMAIL_DOMAIN}`,
    tel: `+21650${String(number).padStart(6, "0")}`,
  };
}

function getDepartureDate(daysFromNow) {
  const date = new Date();
  date.setDate(date.getDate() + daysFromNow);
  date.setHours(0, 0, 0, 0);
  return date;
}

function routeGeometry(origin, destination) {
  const start = cities[origin];
  const end = cities[destination];
  const midLat = (start.lat + end.lat) / 2;
  const midLng = (start.lng + end.lng) / 2;

  return {
    type: "LineString",
    coordinates: [
      [start.lng, start.lat],
      [midLng, midLat],
      [end.lng, end.lat],
    ],
  };
}

async function seed() {
  const mongoUri = process.env.MONGO_URI || process.env.MONGODB_URI;
  if (!mongoUri) {
    throw new Error("Missing MONGO_URI or MONGODB_URI in your .env file");
  }

  await mongoose.connect(mongoUri);
  console.log("Connected to MongoDB");

  const identities = providers.map((_, index) => demoIdentity(index));
  const safeIdentityPairs = identities.map(({ userName, email }) => ({ userName, email }));
  const markedDemoProviders = await User.find({
    role: "provider",
    providerType: "driver",
    businessName: DEMO_MARKER,
    $or: safeIdentityPairs,
  }).select("_id");

  // Match legacy records from the original seed only by their exact paired
  // username/email and original demo DOB/phone, never by a broad prefix.
  const legacyIdentityPairs = identities.map(({ userName, email, tel }) => ({
    userName,
    email,
    tel,
    role: "provider",
    providerType: "driver",
    dateOfBirth: DEMO_DATE_OF_BIRTH,
  }));
  const legacyDemoProviders = await User.find({ $or: legacyIdentityPairs }).select("_id");
  const providerIds = [...markedDemoProviders, ...legacyDemoProviders].map((user) => user._id);

  if (providerIds.length) {
    await Listing.deleteMany({ provider: { $in: providerIds } });
    await User.deleteMany({ _id: { $in: providerIds } });
  }

  const createdProviders = [];
  for (let index = 0; index < providers.length; index += 1) {
    const identity = identities[index];
    const provider = new User({
      ...providers[index],
      ...identity,
      dateOfBirth: DEMO_DATE_OF_BIRTH,
      password: DEMO_PASSWORD,
      role: "provider",
      providerType: "driver",
      status: "active",
      // Keep the model default of unverified; the seed has no admin verification flow.
      businessName: DEMO_MARKER,
      subscription: {
        trialStartedAt: new Date(),
        trialEndsAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      },
    });

    // save() preserves the existing password hashing pre-save hook.
    await provider.save();
    createdProviders.push(provider);
  }

  const listings = rides.map((ride) => ({
    provider: createdProviders[ride.provider]._id,
    serviceType: "ride",
    origin: ride.origin,
    destination: ride.destination,
    departureDate: getDepartureDate(ride.day),
    departureTime: ride.time,
    price: ride.price,
    availableSeats: ride.seats,
    duration: ride.duration,
    originCoordinates: cities[ride.origin],
    destinationCoordinates: cities[ride.destination],
    geometry: routeGeometry(ride.origin, ride.destination),
    status: "active",
    notes: `Demo ride from ${ride.origin} to ${ride.destination}.`,
  }));

  await Listing.insertMany(listings);

  console.log(`Created ${createdProviders.length} demo providers`);
  console.log(`Created ${listings.length} active demo ride listings`);
  console.log("Demo seed completed successfully.");
}

seed()
  .catch((error) => {
    console.error("Seed failed:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  });
