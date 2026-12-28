// Built-in directory of 32 Indian cities across all regions with realistic
// fallback weather data (used only when offline or if the live API fails).
// Coordinates are used directly with the Open-Meteo API for real-time data.

window.INDIAN_CITIES = [
  // South
  {
    id: "bengaluru",
    name: "Bengaluru",
    aliases: ["bangalore", "blr"],
    state: "Karnataka",
    region: "South",
    lat: 12.9716,
    lon: 77.5946,
    fallback: {
      temp: 26, feelsLike: 27, humidity: 58, windSpeed: 12, windDir: 255, windGust: 19,
      precipitation: 0, precipProb: 15, pressure: 1014, visibility: 10, uvIndex: 6,
      cloudCover: 35, dewPoint: 17, code: 2, isDay: 1, high: 28, low: 17,
      sunrise: "06:40", sunset: "18:01", aqi: 68
    }
  },
  {
    id: "chennai",
    name: "Chennai",
    aliases: ["madras", "maa"],
    state: "Tamil Nadu",
    region: "South",
    lat: 13.0827,
    lon: 80.2707,
    fallback: {
      temp: 29, feelsLike: 33, humidity: 74, windSpeed: 16, windDir: 65, windGust: 24,
      precipitation: 0.4, precipProb: 35, pressure: 1013, visibility: 9, uvIndex: 7,
      cloudCover: 45, dewPoint: 24, code: 2, isDay: 1, high: 31, low: 23,
      sunrise: "06:28", sunset: "17:48", aqi: 84
    }
  },
  {
    id: "hyderabad",
    name: "Hyderabad",
    aliases: ["hyd", "secunderabad"],
    state: "Telangana",
    region: "South",
    lat: 17.385,
    lon: 78.4867,
    fallback: {
      temp: 27, feelsLike: 27, humidity: 48, windSpeed: 11, windDir: 110, windGust: 17,
      precipitation: 0, precipProb: 5, pressure: 1015, visibility: 10, uvIndex: 6,
      cloudCover: 15, dewPoint: 15, code: 1, isDay: 1, high: 29, low: 16,
      sunrise: "06:42", sunset: "17:50", aqi: 92
    }
  },
  {
    id: "kochi",
    name: "Kochi",
    aliases: ["cochin", "ernakulam"],
    state: "Kerala",
    region: "South",
    lat: 9.9312,
    lon: 76.2673,
    fallback: {
      temp: 30, feelsLike: 35, humidity: 76, windSpeed: 10, windDir: 290, windGust: 16,
      precipitation: 1.2, precipProb: 45, pressure: 1011, visibility: 8, uvIndex: 7,
      cloudCover: 55, dewPoint: 25, code: 61, isDay: 1, high: 32, low: 24,
      sunrise: "06:42", sunset: "18:10", aqi: 52
    }
  },
  {
    id: "thiruvananthapuram",
    name: "Thiruvananthapuram",
    aliases: ["trivandrum", "tvm"],
    state: "Kerala",
    region: "South",
    lat: 8.5241,
    lon: 76.9366,
    fallback: {
      temp: 30, feelsLike: 34, humidity: 75, windSpeed: 13, windDir: 300, windGust: 20,
      precipitation: 0.6, precipProb: 35, pressure: 1011, visibility: 9, uvIndex: 7,
      cloudCover: 45, dewPoint: 25, code: 2, isDay: 1, high: 32, low: 24,
      sunrise: "06:38", sunset: "18:08", aqi: 46
    }
  },
  {
    id: "coimbatore",
    name: "Coimbatore",
    aliases: ["kovai"],
    state: "Tamil Nadu",
    region: "South",
    lat: 11.0168,
    lon: 76.9558,
    fallback: {
      temp: 28, feelsLike: 29, humidity: 56, windSpeed: 14, windDir: 75, windGust: 21,
      precipitation: 0, precipProb: 10, pressure: 1013, visibility: 10, uvIndex: 6,
      cloudCover: 25, dewPoint: 18, code: 1, isDay: 1, high: 30, low: 20,
      sunrise: "06:40", sunset: "18:06", aqi: 61
    }
  },
  {
    id: "visakhapatnam",
    name: "Visakhapatnam",
    aliases: ["vizag", "waltair"],
    state: "Andhra Pradesh",
    region: "South",
    lat: 17.6868,
    lon: 83.2185,
    fallback: {
      temp: 28, feelsLike: 31, humidity: 70, windSpeed: 15, windDir: 45, windGust: 23,
      precipitation: 0, precipProb: 15, pressure: 1015, visibility: 9, uvIndex: 6,
      cloudCover: 30, dewPoint: 22, code: 2, isDay: 1, high: 29, low: 20,
      sunrise: "06:24", sunset: "17:30", aqi: 78
    }
  },

  // North
  {
    id: "delhi",
    name: "New Delhi",
    aliases: ["delhi", "ncr", "del"],
    state: "Delhi",
    region: "North",
    lat: 28.6139,
    lon: 77.209,
    fallback: {
      temp: 18, feelsLike: 17, humidity: 54, windSpeed: 9, windDir: 300, windGust: 15,
      precipitation: 0, precipProb: 5, pressure: 1019, visibility: 4, uvIndex: 4,
      cloudCover: 20, dewPoint: 9, code: 45, isDay: 1, high: 21, low: 8,
      sunrise: "07:12", sunset: "17:32", aqi: 245
    }
  },
  {
    id: "jaipur",
    name: "Jaipur",
    aliases: ["pink city", "jai"],
    state: "Rajasthan",
    region: "North",
    lat: 26.9124,
    lon: 75.7873,
    fallback: {
      temp: 21, feelsLike: 20, humidity: 42, windSpeed: 10, windDir: 315, windGust: 16,
      precipitation: 0, precipProb: 0, pressure: 1018, visibility: 8, uvIndex: 5,
      cloudCover: 10, dewPoint: 7, code: 0, isDay: 1, high: 23, low: 9,
      sunrise: "07:15", sunset: "17:41", aqi: 168
    }
  },
  {
    id: "chandigarh",
    name: "Chandigarh",
    aliases: ["ixc"],
    state: "Chandigarh",
    region: "North",
    lat: 30.7333,
    lon: 76.7794,
    fallback: {
      temp: 16, feelsLike: 15, humidity: 58, windSpeed: 8, windDir: 320, windGust: 13,
      precipitation: 0, precipProb: 5, pressure: 1020, visibility: 6, uvIndex: 4,
      cloudCover: 25, dewPoint: 8, code: 1, isDay: 1, high: 19, low: 7,
      sunrise: "07:18", sunset: "17:28", aqi: 142
    }
  },
  {
    id: "lucknow",
    name: "Lucknow",
    aliases: ["lko"],
    state: "Uttar Pradesh",
    region: "North",
    lat: 26.8467,
    lon: 80.9462,
    fallback: {
      temp: 19, feelsLike: 18, humidity: 62, windSpeed: 8, windDir: 280, windGust: 14,
      precipitation: 0, precipProb: 5, pressure: 1019, visibility: 4.5, uvIndex: 4,
      cloudCover: 15, dewPoint: 11, code: 45, isDay: 1, high: 22, low: 9,
      sunrise: "06:54", sunset: "17:20", aqi: 212
    }
  },
  {
    id: "amritsar",
    name: "Amritsar",
    aliases: ["atq"],
    state: "Punjab",
    region: "North",
    lat: 31.634,
    lon: 74.8723,
    fallback: {
      temp: 15, feelsLike: 14, humidity: 66, windSpeed: 7, windDir: 310, windGust: 12,
      precipitation: 0, precipProb: 5, pressure: 1020, visibility: 3.5, uvIndex: 3,
      cloudCover: 30, dewPoint: 9, code: 45, isDay: 1, high: 18, low: 6,
      sunrise: "07:28", sunset: "17:34", aqi: 175
    }
  },
  {
    id: "varanasi",
    name: "Varanasi",
    aliases: ["banaras", "benares", "kashi"],
    state: "Uttar Pradesh",
    region: "North",
    lat: 25.3176,
    lon: 82.9739,
    fallback: {
      temp: 20, feelsLike: 20, humidity: 60, windSpeed: 9, windDir: 270, windGust: 14,
      precipitation: 0, precipProb: 5, pressure: 1018, visibility: 5, uvIndex: 4,
      cloudCover: 15, dewPoint: 12, code: 1, isDay: 1, high: 23, low: 10,
      sunrise: "06:44", sunset: "17:15", aqi: 196
    }
  },
  {
    id: "shimla",
    name: "Shimla",
    aliases: ["simla"],
    state: "Himachal Pradesh",
    region: "North",
    lat: 31.1048,
    lon: 77.1734,
    fallback: {
      temp: 9, feelsLike: 7, humidity: 48, windSpeed: 10, windDir: 330, windGust: 18,
      precipitation: 0, precipProb: 10, pressure: 1021, visibility: 10, uvIndex: 4,
      cloudCover: 25, dewPoint: -1, code: 1, isDay: 1, high: 13, low: 2,
      sunrise: "07:17", sunset: "17:26", aqi: 42
    }
  },
  {
    id: "srinagar",
    name: "Srinagar",
    aliases: ["kashmir"],
    state: "Jammu & Kashmir",
    region: "North",
    lat: 34.0837,
    lon: 74.7973,
    fallback: {
      temp: 5, feelsLike: 3, humidity: 64, windSpeed: 6, windDir: 340, windGust: 11,
      precipitation: 0, precipProb: 20, pressure: 1022, visibility: 8, uvIndex: 3,
      cloudCover: 50, dewPoint: -1, code: 3, isDay: 1, high: 8, low: -2,
      sunrise: "07:36", sunset: "17:26", aqi: 58
    }
  },
  {
    id: "dehradun",
    name: "Dehradun",
    aliases: ["ddn"],
    state: "Uttarakhand",
    region: "North",
    lat: 30.3165,
    lon: 78.0322,
    fallback: {
      temp: 16, feelsLike: 15, humidity: 52, windSpeed: 7, windDir: 310, windGust: 12,
      precipitation: 0, precipProb: 5, pressure: 1020, visibility: 9, uvIndex: 4,
      cloudCover: 15, dewPoint: 6, code: 0, isDay: 1, high: 20, low: 6,
      sunrise: "07:12", sunset: "17:24", aqi: 96
    }
  },
  {
    id: "leh",
    name: "Leh",
    aliases: ["ladakh"],
    state: "Ladakh",
    region: "North",
    lat: 34.1526,
    lon: 77.5771,
    fallback: {
      temp: -3, feelsLike: -7, humidity: 35, windSpeed: 12, windDir: 295, windGust: 22,
      precipitation: 0, precipProb: 10, pressure: 1025, visibility: 10, uvIndex: 4,
      cloudCover: 15, dewPoint: -16, code: 0, isDay: 1, high: 1, low: -12,
      sunrise: "07:25", sunset: "17:15", aqi: 28
    }
  },

  // West
  {
    id: "mumbai",
    name: "Mumbai",
    aliases: ["bombay", "bom"],
    state: "Maharashtra",
    region: "West",
    lat: 19.076,
    lon: 72.8777,
    fallback: {
      temp: 29, feelsLike: 32, humidity: 64, windSpeed: 14, windDir: 310, windGust: 21,
      precipitation: 0, precipProb: 5, pressure: 1013, visibility: 8, uvIndex: 6,
      cloudCover: 20, dewPoint: 21, code: 1, isDay: 1, high: 31, low: 21,
      sunrise: "07:09", sunset: "18:09", aqi: 128
    }
  },
  {
    id: "pune",
    name: "Pune",
    aliases: ["poona", "pnq"],
    state: "Maharashtra",
    region: "West",
    lat: 18.5204,
    lon: 73.8567,
    fallback: {
      temp: 27, feelsLike: 27, humidity: 44, windSpeed: 11, windDir: 290, windGust: 17,
      precipitation: 0, precipProb: 0, pressure: 1014, visibility: 10, uvIndex: 6,
      cloudCover: 10, dewPoint: 13, code: 0, isDay: 1, high: 29, low: 14,
      sunrise: "07:04", sunset: "18:06", aqi: 106
    }
  },
  {
    id: "ahmedabad",
    name: "Ahmedabad",
    aliases: ["amdavad", "amd"],
    state: "Gujarat",
    region: "West",
    lat: 23.0225,
    lon: 72.5714,
    fallback: {
      temp: 26, feelsLike: 25, humidity: 38, windSpeed: 12, windDir: 350, windGust: 18,
      precipitation: 0, precipProb: 0, pressure: 1016, visibility: 9, uvIndex: 5,
      cloudCover: 5, dewPoint: 10, code: 0, isDay: 1, high: 28, low: 13,
      sunrise: "07:19", sunset: "18:02", aqi: 134
    }
  },
  {
    id: "surat",
    name: "Surat",
    aliases: ["stv"],
    state: "Gujarat",
    region: "West",
    lat: 21.1702,
    lon: 72.8311,
    fallback: {
      temp: 28, feelsLike: 29, humidity: 52, windSpeed: 13, windDir: 340, windGust: 19,
      precipitation: 0, precipProb: 0, pressure: 1015, visibility: 9, uvIndex: 6,
      cloudCover: 10, dewPoint: 17, code: 0, isDay: 1, high: 30, low: 17,
      sunrise: "07:15", sunset: "18:04", aqi: 112
    }
  },
  {
    id: "goa",
    name: "Panaji (Goa)",
    aliases: ["goa", "panaji", "panjim", "goi"],
    state: "Goa",
    region: "West",
    lat: 15.4909,
    lon: 73.8278,
    fallback: {
      temp: 30, feelsLike: 33, humidity: 65, windSpeed: 13, windDir: 300, windGust: 20,
      precipitation: 0, precipProb: 5, pressure: 1012, visibility: 10, uvIndex: 7,
      cloudCover: 20, dewPoint: 22, code: 1, isDay: 1, high: 32, low: 21,
      sunrise: "06:58", sunset: "18:11", aqi: 64
    }
  },
  {
    id: "udaipur",
    name: "Udaipur",
    aliases: ["city of lakes"],
    state: "Rajasthan",
    region: "West",
    lat: 24.5854,
    lon: 73.7125,
    fallback: {
      temp: 23, feelsLike: 22, humidity: 36, windSpeed: 10, windDir: 330, windGust: 15,
      precipitation: 0, precipProb: 0, pressure: 1017, visibility: 10, uvIndex: 5,
      cloudCover: 5, dewPoint: 7, code: 0, isDay: 1, high: 25, low: 10,
      sunrise: "07:17", sunset: "17:54", aqi: 92
    }
  },

  // East
  {
    id: "kolkata",
    name: "Kolkata",
    aliases: ["calcutta", "ccu"],
    state: "West Bengal",
    region: "East",
    lat: 22.5726,
    lon: 88.3639,
    fallback: {
      temp: 24, feelsLike: 25, humidity: 58, windSpeed: 9, windDir: 350, windGust: 14,
      precipitation: 0, precipProb: 5, pressure: 1017, visibility: 6, uvIndex: 5,
      cloudCover: 15, dewPoint: 15, code: 1, isDay: 1, high: 26, low: 14,
      sunrise: "06:16", sunset: "17:00", aqi: 186
    }
  },
  {
    id: "bhubaneswar",
    name: "Bhubaneswar",
    aliases: ["bbi"],
    state: "Odisha",
    region: "East",
    lat: 20.2961,
    lon: 85.8245,
    fallback: {
      temp: 26, feelsLike: 27, humidity: 56, windSpeed: 11, windDir: 25, windGust: 17,
      precipitation: 0, precipProb: 5, pressure: 1016, visibility: 8, uvIndex: 5,
      cloudCover: 20, dewPoint: 16, code: 1, isDay: 1, high: 28, low: 15,
      sunrise: "06:21", sunset: "17:14", aqi: 118
    }
  },
  {
    id: "patna",
    name: "Patna",
    aliases: ["pat"],
    state: "Bihar",
    region: "East",
    lat: 25.5941,
    lon: 85.1376,
    fallback: {
      temp: 20, feelsLike: 20, humidity: 64, windSpeed: 8, windDir: 280, windGust: 13,
      precipitation: 0, precipProb: 5, pressure: 1018, visibility: 4, uvIndex: 4,
      cloudCover: 20, dewPoint: 13, code: 45, isDay: 1, high: 22, low: 10,
      sunrise: "06:35", sunset: "17:06", aqi: 224
    }
  },
  {
    id: "ranchi",
    name: "Ranchi",
    aliases: ["ixr"],
    state: "Jharkhand",
    region: "East",
    lat: 23.3441,
    lon: 85.3096,
    fallback: {
      temp: 21, feelsLike: 20, humidity: 48, windSpeed: 10, windDir: 315, windGust: 15,
      precipitation: 0, precipProb: 5, pressure: 1017, visibility: 9, uvIndex: 5,
      cloudCover: 15, dewPoint: 9, code: 1, isDay: 1, high: 23, low: 10,
      sunrise: "06:30", sunset: "17:11", aqi: 104
    }
  },

  // Central
  {
    id: "indore",
    name: "Indore",
    aliases: ["idr"],
    state: "Madhya Pradesh",
    region: "Central",
    lat: 22.7196,
    lon: 75.8577,
    fallback: {
      temp: 24, feelsLike: 23, humidity: 39, windSpeed: 11, windDir: 335, windGust: 17,
      precipitation: 0, precipProb: 0, pressure: 1017, visibility: 9, uvIndex: 5,
      cloudCover: 10, dewPoint: 9, code: 0, isDay: 1, high: 26, low: 11,
      sunrise: "07:05", sunset: "17:49", aqi: 98
    }
  },
  {
    id: "bhopal",
    name: "Bhopal",
    aliases: ["bho"],
    state: "Madhya Pradesh",
    region: "Central",
    lat: 23.2599,
    lon: 77.4126,
    fallback: {
      temp: 23, feelsLike: 22, humidity: 42, windSpeed: 10, windDir: 325, windGust: 15,
      precipitation: 0, precipProb: 0, pressure: 1017, visibility: 8, uvIndex: 5,
      cloudCover: 10, dewPoint: 9, code: 0, isDay: 1, high: 25, low: 10,
      sunrise: "07:00", sunset: "17:42", aqi: 116
    }
  },
  {
    id: "nagpur",
    name: "Nagpur",
    aliases: ["nag"],
    state: "Maharashtra",
    region: "Central",
    lat: 21.1458,
    lon: 79.0882,
    fallback: {
      temp: 26, feelsLike: 26, humidity: 45, windSpeed: 9, windDir: 30, windGust: 14,
      precipitation: 0, precipProb: 0, pressure: 1016, visibility: 9, uvIndex: 6,
      cloudCover: 10, dewPoint: 13, code: 1, isDay: 1, high: 28, low: 13,
      sunrise: "06:48", sunset: "17:40", aqi: 108
    }
  },

  // North-East
  {
    id: "guwahati",
    name: "Guwahati",
    aliases: ["gau", "assam"],
    state: "Assam",
    region: "North-East",
    lat: 26.1445,
    lon: 91.7362,
    fallback: {
      temp: 22, feelsLike: 22, humidity: 68, windSpeed: 6, windDir: 60, windGust: 10,
      precipitation: 0, precipProb: 10, pressure: 1017, visibility: 6, uvIndex: 4,
      cloudCover: 30, dewPoint: 16, code: 2, isDay: 1, high: 24, low: 12,
      sunrise: "06:10", sunset: "16:39", aqi: 122
    }
  },
  {
    id: "shillong",
    name: "Shillong",
    aliases: ["meghalaya"],
    state: "Meghalaya",
    region: "North-East",
    lat: 25.5788,
    lon: 91.8933,
    fallback: {
      temp: 15, feelsLike: 14, humidity: 65, windSpeed: 9, windDir: 80, windGust: 15,
      precipitation: 0, precipProb: 15, pressure: 1019, visibility: 9, uvIndex: 4,
      cloudCover: 40, dewPoint: 8, code: 2, isDay: 1, high: 17, low: 6,
      sunrise: "06:08", sunset: "16:40", aqi: 44
    }
  }
];
