export interface Stop {
  name: string;
  lat: number;
  lng: number;
  arrivalTime: string;
}

export interface Bus {
  id: string;
  busNumber: string;
  from: string;
  to: string;
  departureTime: string;
  arrivalTime: string;
  stops: Stop[];
}

export interface Route {
  from: string;
  to: string;
  buses: Bus[];
}

export const routes: Route[] = [
  {
    from: "City Center",
    to: "Airport",
    buses: [
      {
        id: "b1",
        busNumber: "BUS-101",
        from: "City Center",
        to: "Airport",
        departureTime: "08:00 AM",
        arrivalTime: "09:15 AM",
        stops: [
          { name: "City Center", lat: 12.9716, lng: 77.5946, arrivalTime: "08:00 AM" },
          { name: "Majestic Junction", lat: 12.9777, lng: 77.5713, arrivalTime: "08:15 AM" },
          { name: "Yeshwantpur", lat: 13.0218, lng: 77.5549, arrivalTime: "08:35 AM" },
          { name: "Peenya", lat: 13.0286, lng: 77.5200, arrivalTime: "08:50 AM" },
          { name: "Airport Terminal", lat: 13.1986, lng: 77.7066, arrivalTime: "09:15 AM" },
        ],
      },
      {
        id: "b2",
        busNumber: "BUS-102",
        from: "City Center",
        to: "Airport",
        departureTime: "09:30 AM",
        arrivalTime: "10:45 AM",
        stops: [
          { name: "City Center", lat: 12.9716, lng: 77.5946, arrivalTime: "09:30 AM" },
          { name: "Majestic Junction", lat: 12.9777, lng: 77.5713, arrivalTime: "09:45 AM" },
          { name: "Yeshwantpur", lat: 13.0218, lng: 77.5549, arrivalTime: "10:05 AM" },
          { name: "Peenya", lat: 13.0286, lng: 77.5200, arrivalTime: "10:20 AM" },
          { name: "Airport Terminal", lat: 13.1986, lng: 77.7066, arrivalTime: "10:45 AM" },
        ],
      },
      {
        id: "b3",
        busNumber: "BUS-115",
        from: "City Center",
        to: "Airport",
        departureTime: "11:00 AM",
        arrivalTime: "12:15 PM",
        stops: [
          { name: "City Center", lat: 12.9716, lng: 77.5946, arrivalTime: "11:00 AM" },
          { name: "Majestic Junction", lat: 12.9777, lng: 77.5713, arrivalTime: "11:15 AM" },
          { name: "Yeshwantpur", lat: 13.0218, lng: 77.5549, arrivalTime: "11:35 AM" },
          { name: "Peenya", lat: 13.0286, lng: 77.5200, arrivalTime: "11:50 AM" },
          { name: "Airport Terminal", lat: 13.1986, lng: 77.7066, arrivalTime: "12:15 PM" },
        ],
      },
    ],
  },
  {
    from: "Railway Station",
    to: "University",
    buses: [
      {
        id: "b4",
        busNumber: "BUS-204",
        from: "Railway Station",
        to: "University",
        departureTime: "07:30 AM",
        arrivalTime: "08:30 AM",
        stops: [
          { name: "Railway Station", lat: 12.9767, lng: 77.5713, arrivalTime: "07:30 AM" },
          { name: "Town Hall", lat: 12.9600, lng: 77.5732, arrivalTime: "07:45 AM" },
          { name: "Market Square", lat: 12.9550, lng: 77.5850, arrivalTime: "07:58 AM" },
          { name: "Science Park", lat: 12.9450, lng: 77.5960, arrivalTime: "08:12 AM" },
          { name: "University Campus", lat: 12.9340, lng: 77.6070, arrivalTime: "08:30 AM" },
        ],
      },
      {
        id: "b5",
        busNumber: "BUS-205",
        from: "Railway Station",
        to: "University",
        departureTime: "08:15 AM",
        arrivalTime: "09:15 AM",
        stops: [
          { name: "Railway Station", lat: 12.9767, lng: 77.5713, arrivalTime: "08:15 AM" },
          { name: "Town Hall", lat: 12.9600, lng: 77.5732, arrivalTime: "08:30 AM" },
          { name: "Market Square", lat: 12.9550, lng: 77.5850, arrivalTime: "08:43 AM" },
          { name: "Science Park", lat: 12.9450, lng: 77.5960, arrivalTime: "08:57 AM" },
          { name: "University Campus", lat: 12.9340, lng: 77.6070, arrivalTime: "09:15 AM" },
        ],
      },
    ],
  },
  {
    from: "Hospital",
    to: "Shopping Mall",
    buses: [
      {
        id: "b6",
        busNumber: "BUS-310",
        from: "Hospital",
        to: "Shopping Mall",
        departureTime: "10:00 AM",
        arrivalTime: "10:45 AM",
        stops: [
          { name: "City Hospital", lat: 12.9900, lng: 77.6100, arrivalTime: "10:00 AM" },
          { name: "North Gate", lat: 12.9980, lng: 77.6200, arrivalTime: "10:12 AM" },
          { name: "Electronics Hub", lat: 13.0050, lng: 77.6300, arrivalTime: "10:25 AM" },
          { name: "Central Mall", lat: 13.0120, lng: 77.6400, arrivalTime: "10:45 AM" },
        ],
      },
      {
        id: "b7",
        busNumber: "BUS-311",
        from: "Hospital",
        to: "Shopping Mall",
        departureTime: "12:30 PM",
        arrivalTime: "01:15 PM",
        stops: [
          { name: "City Hospital", lat: 12.9900, lng: 77.6100, arrivalTime: "12:30 PM" },
          { name: "North Gate", lat: 12.9980, lng: 77.6200, arrivalTime: "12:42 PM" },
          { name: "Electronics Hub", lat: 13.0050, lng: 77.6300, arrivalTime: "12:55 PM" },
          { name: "Central Mall", lat: 13.0120, lng: 77.6400, arrivalTime: "01:15 PM" },
        ],
      },
    ],
  },
];

export function findBuses(from: string, to: string): Bus[] {
  const fromLower = from.toLowerCase().trim();
  const toLower = to.toLowerCase().trim();
  const matched: Bus[] = [];
  for (const route of routes) {
    if (
      route.from.toLowerCase().includes(fromLower) ||
      route.buses[0]?.stops.some((s) => s.name.toLowerCase().includes(fromLower))
    ) {
      if (
        route.to.toLowerCase().includes(toLower) ||
        route.buses[0]?.stops.some((s) => s.name.toLowerCase().includes(toLower))
      ) {
        matched.push(...route.buses);
      }
    }
  }
  if (matched.length === 0) {
    return routes.flatMap((r) => r.buses);
  }
  return matched;
}

export function getBusById(id: string): Bus | undefined {
  return routes.flatMap((r) => r.buses).find((b) => b.id === id);
}
