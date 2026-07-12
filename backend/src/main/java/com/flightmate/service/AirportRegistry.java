package com.flightmate.service;

import org.springframework.stereotype.Component;

import java.util.HashMap;
import java.util.Map;

/**
 * Built-in registry of airport coordinates [longitude, latitude].
 * Used as the destination for route calculations — no API call needed.
 * Covers all major Indian domestic + international airports.
 */
@Component
public class AirportRegistry {

    // Key: IATA code (uppercase), Value: [longitude, latitude]
    private static final Map<String, double[]> AIRPORTS = new HashMap<>();

    static {
        // ── India — Major hubs ────────────────────────────────────────────────
        AIRPORTS.put("DEL", new double[]{77.0889, 28.5562});   // Indira Gandhi, Delhi
        AIRPORTS.put("BOM", new double[]{72.8679, 19.0896});   // Chhatrapati Shivaji, Mumbai
        AIRPORTS.put("MAA", new double[]{80.1694, 12.9900});   // Chennai
        AIRPORTS.put("BLR", new double[]{77.7063, 13.1986});   // Kempegowda, Bengaluru
        AIRPORTS.put("HYD", new double[]{78.4298, 17.2403});   // Rajiv Gandhi, Hyderabad
        AIRPORTS.put("CCU", new double[]{88.4469, 22.6531});   // Netaji Subhas, Kolkata
        AIRPORTS.put("COK", new double[]{76.3708, 10.1520});   // Cochin
        AIRPORTS.put("AMD", new double[]{72.6347, 23.0772});   // Sardar Vallabhbhai Patel, Ahmedabad
        AIRPORTS.put("PNQ", new double[]{73.9197, 18.5822});   // Pune
        AIRPORTS.put("GOI", new double[]{73.8313, 15.3808});   // Goa (Dabolim)
        AIRPORTS.put("JAI", new double[]{75.8122, 26.8243});   // Jaipur
        AIRPORTS.put("LKO", new double[]{80.8893, 26.7606});   // Lucknow
        AIRPORTS.put("PAT", new double[]{85.0880, 25.5913});   // Patna
        AIRPORTS.put("BHO", new double[]{77.3375, 23.2875});   // Bhopal
        AIRPORTS.put("IXC", new double[]{76.7885, 30.6735});   // Chandigarh
        AIRPORTS.put("ATQ", new double[]{74.7973, 31.7096});   // Amritsar
        AIRPORTS.put("SXR", new double[]{74.7742, 33.9871});   // Srinagar
        AIRPORTS.put("GAU", new double[]{85.5328, 26.1053});   // Guwahati (Lokpriya Gopinath)
        AIRPORTS.put("BBI", new double[]{85.8178, 20.2444});   // Bhubaneswar
        AIRPORTS.put("VTZ", new double[]{83.2244, 17.7212});   // Visakhapatnam
        AIRPORTS.put("TRV", new double[]{76.9201, 8.4821});    // Thiruvananthapuram
        AIRPORTS.put("TRZ", new double[]{78.7093, 10.7654});   // Tiruchirappalli
        AIRPORTS.put("IXE", new double[]{74.8901, 12.9613});   // Mangalore
        AIRPORTS.put("NAG", new double[]{79.0472, 21.0922});   // Nagpur
        AIRPORTS.put("IXM", new double[]{78.0934, 9.8345});    // Madurai
        AIRPORTS.put("VGA", new double[]{80.7967, 16.5304});   // Vijayawada
        AIRPORTS.put("RPR", new double[]{81.7388, 21.1804});   // Raipur
        AIRPORTS.put("JDH", new double[]{73.0489, 26.2511});   // Jodhpur
        AIRPORTS.put("UDR", new double[]{73.8961, 24.6177});   // Udaipur
        AIRPORTS.put("IXJ", new double[]{74.8374, 32.6891});   // Jammu
        AIRPORTS.put("DIB", new double[]{95.0167, 27.4839});   // Dibrugarh
        AIRPORTS.put("IMF", new double[]{93.8967, 24.7600});   // Imphal
        AIRPORTS.put("IXL", new double[]{77.5465, 34.1359});   // Leh
        AIRPORTS.put("GWL", new double[]{78.2278, 26.2933});   // Gwalior
        AIRPORTS.put("IDR", new double[]{75.8011, 22.7218});   // Indore
        AIRPORTS.put("BDQ", new double[]{73.2263, 22.3362});   // Vadodara
        AIRPORTS.put("RAJ", new double[]{70.7796, 22.3092});   // Rajkot
        AIRPORTS.put("STV", new double[]{72.7418, 21.1141});   // Surat
        AIRPORTS.put("IXB", new double[]{88.3286, 26.6812});   // Bagdogra (Siliguri)
        AIRPORTS.put("IXA", new double[]{91.2404, 23.8872});   // Agartala
        AIRPORTS.put("IXU", new double[]{75.3981, 19.8633});   // Aurangabad
        AIRPORTS.put("HBX", new double[]{75.0850, 15.3617});   // Hubli
        AIRPORTS.put("CDP", new double[]{78.7723, 14.5079});   // Cuddapah

        // ── International ─────────────────────────────────────────────────────
        AIRPORTS.put("DXB", new double[]{55.3644, 25.2532});   // Dubai
        AIRPORTS.put("AUH", new double[]{54.6511, 24.4331});   // Abu Dhabi
        AIRPORTS.put("SIN", new double[]{103.9915, 1.3644});   // Singapore Changi
        AIRPORTS.put("KUL", new double[]{101.7098, 2.7456});   // Kuala Lumpur
        AIRPORTS.put("BKK", new double[]{100.7472, 13.6900});  // Bangkok Suvarnabhumi
        AIRPORTS.put("HKG", new double[]{113.9145, 22.3080});  // Hong Kong
        AIRPORTS.put("NRT", new double[]{140.3864, 35.7647});  // Tokyo Narita
        AIRPORTS.put("ICN", new double[]{126.4511, 37.4602});  // Seoul Incheon
        AIRPORTS.put("LHR", new double[]{-0.4543, 51.4775});   // London Heathrow
        AIRPORTS.put("CDG", new double[]{2.5479, 49.0097});    // Paris Charles de Gaulle
        AIRPORTS.put("FRA", new double[]{8.5706, 50.0333});    // Frankfurt
        AIRPORTS.put("JFK", new double[]{-73.7789, 40.6413}); // New York JFK
        AIRPORTS.put("ORD", new double[]{-87.9048, 41.9742}); // Chicago O'Hare
        AIRPORTS.put("SYD", new double[]{151.1772, -33.9399}); // Sydney
        AIRPORTS.put("CMB", new double[]{79.8841, 7.1803});    // Colombo
        AIRPORTS.put("KTM", new double[]{85.3592, 27.6966});   // Kathmandu
        AIRPORTS.put("DAC", new double[]{90.3978, 23.8433});   // Dhaka
        AIRPORTS.put("MLE", new double[]{73.5293, 4.1918});    // Male (Maldives)
        AIRPORTS.put("RGN", new double[]{96.1322, 16.9073});   // Yangon
    }

    /**
     * Get coordinates [longitude, latitude] for an IATA code.
     * Returns null if the airport is not in the registry.
     */
    public double[] getCoordinates(String iataCode) {
        if (iataCode == null) return null;
        return AIRPORTS.get(iataCode.trim().toUpperCase());
    }

    public boolean isKnown(String iataCode) {
        return iataCode != null && AIRPORTS.containsKey(iataCode.trim().toUpperCase());
    }
}
