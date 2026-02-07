# 🫖 UniTea

**A Decentralized, Self-Correcting Trust System for Anonymous Campus Rumors**

UniTea is an innovative platform that enables anonymous sharing and verification of campus information without requiring a central moderator. Using advanced mathematical models and machine learning techniques, the system automatically detects malicious actors and rewards truthful contributors.

---

## 🌟 Key Features

### 1. **Blind Signature Authentication**
- Complete anonymity while preventing duplicate accounts
- Cryptographically unlinkable email-to-token mapping
- University email verification for campus-only access

### 2. **Three-Layer Defense System**

#### **Phase 1: The Gatekeeper (Swarm Brake)**
- Dynamic velocity locks using Mean Bisector Analysis
- Prevents coordinated "flash mob" attacks
- Automatically freezes suspicious rumor scores

#### **Phase 2: The Semantic Judge**
- Latent Semantic Indexing (LSI) for content verification
- Detects generic or irrelevant feedback
- Reduces weight of low-quality votes

#### **Phase 3: The Retroactive Audit**
- 24-hour consensus window
- Emergent truth determination
- Trust score rewards/penalties based on accuracy

### 3. **Anti-Collusion Engine**
- Detects coordinated voting patterns
- Reduces influence of collusion rings
- Graph-based swarm detection

### 4. **Trust Score System**
- Dynamic user reputation (0-5 scale)
- Forgetting factor for natural decay
- Rewards accuracy, penalizes misinformation

### 5. **Auto-Archival Protocol**
- 4-month lifecycle for rumors
- Trust score preservation
- Keeps platform fresh and relevant

---

## 🏗️ Architecture

```
UniTea/
├── Backend (Node.js + Express)
│   ├── Blind Signature Authentication
│   ├── QRA (Quality Repository Approach)
│   ├── LSI (Latent Semantic Indexing)
│   ├── Mean Bisector Analysis
│   └── Anti-Collusion Detection
│
└── Frontend (Next.js + React)
    ├── Authentication Flow
    ├── Rumor Feed
    ├── Voting Interface
    └── User Dashboard
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ and npm
- Git

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/unitea.git
cd unitea

# Install backend dependencies
npm install

# Install frontend dependencies
cd frontend
npm install
cd ..
```

### Running the Application

#### Start Backend (Terminal 1)
```bash
npm start
# Server runs on http://localhost:5000
```

#### Start Frontend (Terminal 2)
```bash
cd frontend
npm run dev
# Frontend runs on http://localhost:3000
```

### Verify Installation
```bash
curl http://localhost:5000/
# Should return system information
```

---

## 📖 API Documentation

### Authentication Endpoints

#### Get Public Key
```http
GET /auth/public-key
```

Returns the server's RSA public key for blind signature protocol.

#### Request Blind Signature
```http
POST /auth/blind-sign
Content-Type: application/json

{
  "blindedToken": "hex-string",
  "email": "student@university.edu"
}
```

#### Register Token
```http
POST /auth/register-token
Content-Type: application/json

{
  "tokenId": "unblinded-token-id",
  "signature": "unblinded-signature"
}
```

### Rumor Endpoints

#### Create Rumor
```http
POST /rumors
X-Token-ID: your-token-id
X-Signature: your-signature
Content-Type: application/json

{
  "content": "Rumor text (10-2000 chars)",
  "category": "general" // optional
}
```

#### List Rumors
```http
GET /rumors?state=NEUTRAL&sortBy=trustScore&limit=50
```

Query Parameters:
- `state`: Filter by state (NEUTRAL, PROBATION, EMERGENT_TRUTH, FINALIZED)
- `category`: Filter by category
- `sortBy`: Sort order (newest, oldest, trustScore)
- `limit`: Max results (default 50, max 100)
- `offset`: Pagination offset

#### Get Rumor Details
```http
GET /rumors/:id
```

#### Vote on Rumor
```http
POST /rumors/:id/vote
X-Token-ID: your-token-id
X-Signature: your-signature
Content-Type: application/json

{
  "voteType": "CONFIRM", // or "DENY"
  "feedback": "Detailed explanation (min 10 chars)"
}
```

#### Get Vote Breakdown
```http
GET /rumors/:id/votes
```

### Admin Endpoints

#### System Status
```http
GET /admin/status
```

Returns comprehensive system statistics including:
- User statistics
- Rumor states
- Gatekeeper metrics
- Semantic analysis stats
- Anti-collusion data
- Audit status

#### Trigger Manual Audit
```http
POST /admin/audit/trigger
```

---

## 🧪 Testing

See [TESTING_GUIDE.md](./TESTING_GUIDE.md) for comprehensive testing scenarios.

Quick test:
```bash
# Check server health
curl http://localhost:5000/

# Get system status
curl http://localhost:5000/admin/status
```

---

## 📊 How It Works

### 1. User Registration
```
Student Email
    ↓
University Domain Validation
    ↓
Email Hashed → List A (unlinkable)
    ↓
Blind Token Signed
    ↓
Token Registered → List B (anonymous)
    ↓
User Created (Trust Score = 2.5)
```

### 2. Rumor Lifecycle
```
NEUTRAL
    ↓ (if velocity > threshold)
PROBATION (trust score frozen)
    ↓ (after semantic analysis)
EMERGENT_TRUTH (consensus determined)
    ↓ (after retroactive audit)
FINALIZED (trust scores updated)
    ↓ (after 4 months)
ARCHIVED
```

### 3. Vote Weight Calculation
```
Final Weight = Base Weight × Semantic Weight × Collusion Weight

where:
- Base Weight = User Trust Score / 5
- Semantic Weight = LSI analysis (0.1 - 1.0)
- Collusion Weight = 1 / (1 + collusion score)
```

### 4. Trust Score Updates
```
New Trust = Old Trust × λ + Δ

where:
- λ = 0.95 (forgetting factor)
- Δ = +0.1 (correct vote) or -0.15 (wrong vote)
```

---

## 🔒 Security & Privacy

### Anonymity Guarantees
- **List A** (approved emails) and **List B** (active tokens) are cryptographically unlinkable
- Email addresses are hashed with SHA-256
- No personal data is stored in user records
- Blind signatures ensure server cannot link email to token

### Attack Resistance
- **Swarm Attacks**: Detected via Mean Bisector Analysis
- **Stealth Swarms**: Detected via LSI semantic clustering
- **Collusion Rings**: Detected via correlation analysis
- **Sybil Attacks**: Prevented by university email requirement
- **Bot Attacks**: Prevented by mandatory text feedback

---

## 📁 Project Structure

```
unitea/
├── src/
│   ├── config/
│   │   └── constants.js           # System constants
│   ├── models/
│   │   ├── User.js                # User trust management
│   │   ├── Rumor.js               # Rumor lifecycle
│   │   └── Vote.js                # Vote weighting
│   ├── services/
│   │   ├── blindSignature.js      # Anonymous auth
│   │   ├── gatekeeper.js          # Phase 1: Velocity
│   │   ├── semanticJudge.js       # Phase 2: Content
│   │   ├── retroactiveAudit.js    # Phase 3: Truth
│   │   ├── antiCollusion.js       # Swarm detection
│   │   └── qra/
│   │       ├── lsi.js             # LSI implementation
│   │       ├── meanBisector.js    # Dynamic thresholds
│   │       ├── clustering.js      # K-means clustering
│   │       └── similarity.js      # Cosine similarity
│   ├── jobs/
│   │   ├── auditLoop.js           # 24h audit cycle
│   │   └── archiver.js            # 4-month cleanup
│   ├── routes/
│   │   ├── auth.js                # Auth endpoints
│   │   ├── rumors.js              # Rumor endpoints
│   │   └── admin.js               # Admin endpoints
│   ├── utils/
│   │   └── crypto.js              # RSA operations
│   └── index.js                   # Server entry
├── frontend/
│   └── src/
│       ├── app/                   # Next.js pages
│       ├── components/            # React components
│       └── styles/                # CSS modules
├── data/
│   ├── approved-emails.json       # List A (hashed)
│   ├── users.json                 # List B (tokens)
│   ├── rumors.json                # All rumors
│   ├── votes.json                 # All votes
│   └── server-keys.json           # RSA keys
├── IMPLEMENTATION_STATUS.md       # Feature completion report
├── TESTING_GUIDE.md              # Testing scenarios
└── README.md                     # This file
```

---

## ⚙️ Configuration

Edit `src/config/constants.js` to customize:

```javascript
// Trust Configuration
INITIAL_TRUST_SCORE: 2.5,
TRUST_REWARD: 0.1,
TRUST_PENALTY: 0.15,
FORGETTING_FACTOR: 0.95,

// Timing
CONSENSUS_WINDOW_HOURS: 24,
ARCHIVE_MONTHS: 4,

// Detection
VELOCITY_MULTIPLIER: 2.0,
SIMILARITY_THRESHOLD: 0.7,
CORRELATION_THRESHOLD: 0.8,

// Valid Email Domains
VALID_EMAIL_DOMAINS: [
  'university.edu',
  'uni.edu',
  'student.edu',
  'edu.pk'
]
```

---

## 📈 System Requirements

### Development
- **Minimum**: 2GB RAM, 2-core CPU
- **Recommended**: 4GB RAM, 4-core CPU
- **Storage**: ~100MB (grows with data)

### Production
- **Minimum**: 4GB RAM, 4-core CPU
- **Recommended**: 8GB RAM, 8-core CPU
- **Database**: Consider PostgreSQL migration for scale
- **Caching**: Redis recommended for 1000+ concurrent users

---

## 🛠️ Deployment

### Using PM2 (Recommended)

```bash
# Install PM2
npm install -g pm2

# Start backend
pm2 start src/index.js --name unitea-backend

# Start frontend
cd frontend
pm2 start npm --name unitea-frontend -- start

# Save configuration
pm2 save
pm2 startup
```

### Using Docker (Coming Soon)

```dockerfile
# Dockerfile coming in next release
```

---

## 🤝 Contributing

We welcome contributions! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines
- Follow existing code style
- Add comments for complex logic
- Write tests for new features
- Update documentation

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

### Research Papers
- **Quality Repository Approach (QRA)**: Inspired by reputation systems research
- **Mean Bisector Analysis**: Dynamic threshold calculation for anomaly detection
- **Latent Semantic Indexing**: Text similarity and clustering

### Technologies
- **Node.js** - Backend runtime
- **Express** - Web framework
- **Next.js** - React framework
- **Natural** - NLP library
- **node-rsa** - RSA cryptography
- **node-cron** - Job scheduling

---

## 📞 Support

- **Documentation**: See `/docs` folder
- **Issues**: [GitHub Issues](https://github.com/yourusername/unitea/issues)
- **Email**: support@unitea.example.com

---

## 🗺️ Roadmap

### Version 1.0 (Current)
- ✅ Blind signature authentication
- ✅ Three-layer defense system
- ✅ Anti-collusion detection
- ✅ Retroactive trust scoring
- ✅ Auto-archival

### Version 1.1 (Planned)
- [ ] PostgreSQL database migration
- [ ] Redis caching
- [ ] WebSocket real-time updates
- [ ] Push notifications
- [ ] Mobile app (React Native)

### Version 2.0 (Future)
- [ ] Blockchain integration for immutability
- [ ] Multi-university federation
- [ ] Advanced analytics dashboard
- [ ] AI-powered content verification
- [ ] Sentiment analysis

---

## 📊 Statistics

![GitHub stars](https://img.shields.io/github/stars/yourusername/unitea)
![GitHub forks](https://img.shields.io/github/forks/yourusername/unitea)
![GitHub issues](https://img.shields.io/github/issues/yourusername/unitea)
![License](https://img.shields.io/github/license/yourusername/unitea)

---

## 🎓 Academic Use

This project is suitable for:
- Computer Science research
- Distributed systems courses
- Security and cryptography studies
- Social network analysis
- Machine learning applications

If you use UniTea in academic work, please cite:
```bibtex
@software{unitea2026,
  title={UniTea: A Decentralized Trust System},
  author={Your Name},
  year={2026},
  url={https://github.com/yourusername/unitea}
}
```

---

**Built with ❤️ for transparent, anonymous campus communication**

---

*UniTea - Where truth emerges from community consensus*
