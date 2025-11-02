import { tool } from "@langchain/core/tools";
import { z } from "zod";

const flightSchema = z.object({
  from: z.string().describe("The departure city or airport code (e.g., 'New York City' or 'JFK')."),
  to: z.string().describe("The destination city or airport code (e.g., 'London' or 'LHR')."),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date format must be YYYY-MM-DD").describe("The departure date in YYYY-MM-DD format."),
});

export const searchFlightsTool = tool(
  async (args) => {
    const { from, to, date } = args;
    console.log(`[Tool] Searching flights from ${from} to ${to} on ${date}...`);
    
    if (from.toLowerCase().includes("denver")) {
      return "No direct flights found for the specified route.";
    }

    const mockResults = [
      { airline: "AirA", flight: "AA101", price: 450, departure: `${date}T10:00`, arrival: `${date}T20:30` },
      { airline: "FlyB", flight: "BB202", price: 510, departure: `${date}T12:30`, arrival: `${date}T22:50` },
    ];

    return JSON.stringify(mockResults, null, 2);
  },
  {
    name: "searchFlights",
    description: "Searches for available flights between two cities on a specific date. Use this *first* when the user mentions a date and destination.",
    schema: flightSchema,
  }
);

const hotelSchema = z.object({
  city: z.string().describe("The city for the hotel search (e.g., 'Paris')."),
  checkInDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date format must be YYYY-MM-DD").describe("The check-in date in YYYY-MM-DD format."),
  checkOutDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date format must be YYYY-MM-DD").describe("The check-out date in YYYY-MM-DD format."),
});

export const getHotelDealsTool = tool(
  async (args) => {
    const { city, checkInDate, checkOutDate } = args;
    console.log(`[Tool] Searching hotels in ${city} from ${checkInDate} to ${checkOutDate}...`);

    const mockResults = [
      { name: "Luxury Inn", price_per_night: 220, rating: 4.5 },
      { name: "Budget Stay", price_per_night: 90, rating: 3.0 },
    ];
    
    return JSON.stringify(mockResults, null, 2);
  },
  {
    name: "getHotelDeals",
    description: "Searches for hotel accommodation deals in a specific city for a range of dates. Only call after flights are settled, or if specifically asked for.",
    schema: hotelSchema,
  }
);

const eventsSchema = z.object({
  city: z.string().describe("The city for the event search."),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date format must be YYYY-MM-DD").describe("The date for the events (can be general start date of the trip)."),
});

export const fetchLocalEventsTool = tool(
  async (args) => {
    const { city, date } = args;
    console.log(`[Tool] Fetching local events in ${city} on or around ${date}...`);

    const mockResults = [
      { name: "Local Music Festival", type: "Music", time: "7:00 PM" },
      { name: "Historical Walking Tour", type: "Culture", time: "10:00 AM" },
    ];
    
    return JSON.stringify(mockResults, null, 2);
  },
  {
    name: "fetchLocalEvents",
    description: "Finds local cultural, music, or sightseeing events in a given city on a specific date to build the itinerary.",
    schema: eventsSchema,
  }
);

export const travelTools = [
  searchFlightsTool,
  getHotelDealsTool,
  fetchLocalEventsTool,
];
