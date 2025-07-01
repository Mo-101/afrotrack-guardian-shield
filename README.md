
# AFRO-TRACK: Advanced African Logistics Security Platform

**Next-Generation Anti-Bandit Shipment Tracking System for African Operations**

![AFRO-TRACK Logo](public/lovable-uploads/a4719a29-985a-4f86-b9f2-d378f5e7fab5.png)

## 🌍 Overview

AFRO-TRACK is a sophisticated logistics and shipment tracking platform specifically engineered for the challenging operational environments across Africa. Built with advanced anti-bandit security protocols and real-time GPS tracking, it provides military-grade shipment protection for high-risk corridors including South Sudan, DRC, Northern Nigeria, and other conflict zones.

## 🚛 Core Features

### Real-Time Shipment Tracking
- **Interactive Mapping**: Mapbox-powered maps with Google Satellite/Hybrid layers optimized for African terrain
- **Live GPS Tracking**: Real-time location updates with 5-10 second refresh intervals
- **Weather Integration**: Live weather data for route planning and risk assessment
- **Movement Simulation**: Realistic boda-boda and truck movement patterns for testing

### Multi-Modal Scanning System
- **QR Code Scanning**: Camera-based scanning with tamper-proof validation
- **NFC/RFID Support**: Proximity-based scanning for harsh environments
- **Offline Capability**: Queue scans when offline, auto-sync when connected
- **Manual Entry**: Backup input for extreme conditions

### Advanced Anti-Bandit Security
- **Tamper Detection**: Impossible movement pattern analysis (120km/h speed limits for African roads)
- **Decoy Protocols**: Automatic decoy shipment creation to mislead threats
- **Emergency Codes**: "Red River" protocol for crisis situations
- **Stealth Mode**: Low-visibility interface for sensitive operations
- **Hotspot Monitoring**: Real-time threat level assessment for known bandit areas

### Google Sheets Integration
- **Real-Time Sync**: Bidirectional data synchronization with Google Sheets
- **Automatic Updates**: Location updates from QR scans push directly to sheets
- **Field Testing Routes**: Pre-configured routes for South Sudan operations (Juba-Bor, Juba-Wau)
- **Audit Trail**: Complete tracking history and security event logging

### African-Specific Optimizations
- **Poor Connectivity**: Robust offline operation with intelligent sync
- **Rough Terrain**: Optimized for challenging road conditions
- **Security Protocols**: Military-grade encryption and validation
- **Mobile-First**: Designed for smartphone operation in field conditions

## 🔧 Technology Stack

- **Frontend**: React 18 + TypeScript
- **Mapping**: Mapbox GL JS with custom African terrain styles
- **UI Framework**: Tailwind CSS + Radix UI components
- **Authentication**: Multi-level access control (Admin/Staff/Customer)
- **Data Integration**: Google Sheets API with real-time sync
- **Scanning**: QR Scanner + Web NFC API
- **Geolocation**: High-accuracy GPS with movement validation

## 🛡️ Security Protocols

### Encryption & Validation
- **QR Code Security**: Encrypted with "afro_bandit_proof_2025" validation key
- **Anti-Cloning**: Rapid consecutive scan detection
- **Movement Analysis**: Speed and pattern validation for authenticity
- **Threat Assessment**: Location-based risk evaluation

### Emergency Protocols
- **Silent Alerts**: Covert security notifications
- **Decoy Activation**: Automatic fake shipment creation
- **Emergency Codes**: Instant protocol activation via QR scan
- **Offline Security**: Local threat detection without network dependency

## 🚀 Key Capabilities

### Real-Time Package Tracking
1. **Scan QR Code** - Extract RFID and package details
2. **Activate Tracking** - Bind your phone as the package tracker
3. **Live Updates** - Your phone's GPS updates the package location every 5-10 seconds
4. **Visual Tracking** - Watch real-time movement on the interactive map
5. **Google Sheets Sync** - All location data syncs to your configured spreadsheet

### Field Testing Routes
- **Juba to Bor**: 5-checkpoint route through South Sudan
- **Juba to Wau**: Western corridor testing route
- **Custom Routes**: Add your own waypoints and testing scenarios

### Production Interface
- **Command Center**: Futuristic dashboard with real-time statistics
- **Shipment Overview**: Live status of all packages in transit
- **Security Dashboard**: Threat monitoring and alert management
- **QR Code Generator**: Create new trackable packages

## 📋 Prerequisites

- Modern web browser with camera access
- GPS-enabled device for location tracking
- Google Sheets API access (for data integration)
- Internet connectivity (offline mode available)

## 🔑 API Configuration

### Google Sheets Setup
1. Create a Google Sheet with columns: RFID Tag, Status, Product Description, Destination, Last GPS, Estimated Delivery, Priority, QR Code URL
2. Get your Google Sheets API key from Google Cloud Console
3. Enable Google Sheets API and Google Drive API
4. Update the sheet ID and API key in the application settings

### Mapbox Configuration
- Mapbox public token required for map functionality
- Configured for African terrain optimization
- Custom satellite and hybrid layer integration

## 🌍 Supported Regions

- **South Sudan**: Juba, Bor, Wau, Malakal
- **Kenya**: Nairobi, Mombasa, Kisumu
- **Uganda**: Kampala, Entebbe, Gulu
- **DRC**: Kinshasa, Lubumbashi, Goma
- **Nigeria**: Lagos, Abuja, Kano (Northern regions)

## 📱 Mobile Optimization

- Progressive Web App (PWA) support
- Offline-first architecture
- Battery-efficient GPS tracking
- Touch-optimized scanning interface
- Network-resilient data sync

## 🔒 Security Features

- End-to-end encrypted communications
- Tamper-proof QR code validation
- Anti-bandit movement pattern detection
- Emergency protocol activation
- Stealth mode for high-risk operations

## 🚦 Getting Started

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd afro-track
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure APIs**
   - Add your Google Sheets API key
   - Configure your sheet ID
   - Add Mapbox public token

4. **Start development server**
   ```bash
   npm run dev
   ```

5. **Deploy to production**
   ```bash
   npm run build
   ```

## 📖 Usage

### Basic Tracking
1. Open AFRO-TRACK application
2. Navigate to QR Scanner
3. Scan a package QR code
4. Activate "Track This Package" mode
5. Your phone becomes a live GPS tracker for the package
6. Location updates flow to Google Sheets and map in real-time

### Security Operations
1. Enable Stealth Mode for sensitive operations
2. Monitor Security Dashboard for threat alerts
3. Use Emergency Codes for crisis situations
4. Activate Decoy Protocols when needed

## 🤝 Contributing

This is a specialized security platform for African logistics operations. Contributions should focus on:
- Enhanced security protocols
- African-specific optimizations
- Field testing improvements
- Anti-bandit countermeasures

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## ⚠️ Disclaimer

AFRO-TRACK is designed for legitimate logistics and security operations. Users are responsible for compliance with local laws and regulations. The anti-bandit features are defensive security measures only.

---

**Built for African Resilience. Engineered for Security. Optimized for Results.**

*AFRO-TRACK: Protecting African Commerce, One Package at a Time.*
