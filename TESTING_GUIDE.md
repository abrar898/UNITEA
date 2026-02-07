# UniTea Testing Guide

## 🧪 Comprehensive Testing Scenarios

This guide provides step-by-step instructions to test all features of the UniTea system.

---

## Prerequisites

### 1. Start the Backend
```bash
cd /home/usman/Desktop/unitea
npm start
```

### 2. Verify Server is Running
```bash
curl http://localhost:5000/
```

Expected response:
```json
{
  "name": "UniTea",
  "version": "1.0.0",
  "features": [
    "Blind Signature Authentication",
    "Quality Repository Approach (QRA)",
    "Mean Bisector Analysis",
    "Latent Semantic Indexing",
    "Anti-Collusion Detection"
  ]
}
```

---

## Test Suite 1: Blind Signature Authentication

### Step 1: Get Server Public Key
```bash
curl http://localhost:5000/auth/public-key
```

### Step 2: Request Blind Signature
```bash
curl -X POST http://localhost:5000/auth/blind-sign \
  -H "Content-Type: application/json" \
  -d '{
    "blindedToken": "abc123...",
    "email": "student@university.edu"
  }'
```

### Step 3: Register Token
```bash
curl -X POST http://localhost:5000/auth/register-token \
  -H "Content-Type: application/json" \
  -d '{
    "tokenId": "unblinded-token-id",
    "signature": "unblinded-signature"
  }'
```

### Expected Outcomes:
- ✓ Email validation works (only university domains)
- ✓ Duplicate email rejection
- ✓ Token registration successful
- ✓ User starts with trust score 2.5

---

## Test Suite 2: Rumor Creation & Voting

### Step 1: Create Test User
Use the authentication flow above to create a test user. Save the `tokenId` and `signature`.

### Step 2: Create a Rumor
```bash
curl -X POST http://localhost:5000/rumors \
  -H "Content-Type: application/json" \
  -H "X-Token-ID: your-token-id" \
  -H "X-Signature: your-signature" \
  -d '{
    "content": "The campus library will be renovated next semester",
    "category": "campus"
  }'
```

### Step 3: Vote on Rumor
```bash
curl -X POST http://localhost:5000/rumors/{rumor-id}/vote \
  -H "Content-Type: application/json" \
  -H "X-Token-ID: your-token-id" \
  -H "X-Signature: your-signature" \
  -d '{
    "voteType": "CONFIRM",
    "feedback": "I saw the construction notices posted near the entrance"
  }'
```

### Expected Outcomes:
- ✓ Rumor created in NEUTRAL state
- ✓ Vote recorded with mandatory feedback (min 10 chars)
- ✓ Vote weight = user's trust score / 5
- ✓ Cannot vote twice on same rumor

---

## Test Suite 3: Swarm Attack Detection (Phase 1)

### Scenario: Simulate a Swarm Attack

Create multiple users and have them vote rapidly on the same rumor.

```bash
# Create 10 users quickly
for i in {1..10}; do
  # Register user $i
  # Vote on same rumor with similar feedback
done
```

### Expected Outcomes:
- ✓ Gatekeeper detects high velocity
- ✓ Rumor enters PROBATION state
- ✓ Trust score is FROZEN
- ✓ Probability > threshold triggers alarm

### Check Gatekeeper Status:
```bash
curl http://localhost:5000/admin/status
```

Look for `gatekeeper.probationRumors > 0`

---

## Test Suite 4: Semantic Analysis (Phase 2)

### Scenario: Mixed Feedback Quality

Create votes with varying feedback quality:

**High Quality (should get full weight):**
```json
{
  "voteType": "CONFIRM",
  "feedback": "I attended the meeting where the dean announced the renovation plans. Construction starts in May 2026."
}
```

**Generic (should get reduced weight):**
```json
{
  "voteType": "CONFIRM",
  "feedback": "This is true yes definitely real"
}
```

### Expected Outcomes:
- ✓ Generic feedback gets semantic weight < 0.7
- ✓ Detailed feedback gets semantic weight ≈ 1.0
- ✓ Weighted votes reflect quality differences

### Check Vote Weights:
```bash
curl http://localhost:5000/rumors/{rumor-id}/votes
```

Look at `semanticWeight` field for each vote.

---

## Test Suite 5: Anti-Collusion Detection (Phase 3)

### Scenario: Coordinated Voting Pattern

Create 3 users who:
1. Vote the same way on 5+ rumors
2. Always agree with each other

### Expected Outcomes:
- ✓ System detects high correlation (> 0.8)
- ✓ Collusion weights reduced to ~0.5
- ✓ Independent voters maintain weight 1.0

### Check Collusion Stats:
```bash
curl http://localhost:5000/admin/status
```

Look for `antiCollusion.highlyCorrelatedPairs`

---

## Test Suite 6: Retroactive Audit (24-Hour Cycle)

### Scenario: Fast-Forward Audit

Manually trigger the audit cycle:

```bash
curl -X POST http://localhost:5000/admin/audit/trigger
```

### Expected Outcomes:
- ✓ Rumors > 24 hours old are audited
- ✓ Emergent truth determined (CONFIRMED/DENIED/UNDETERMINED)
- ✓ Users who voted correctly gain trust (+0.1)
- ✓ Users who voted incorrectly lose trust (-0.15)
- ✓ Undetermined rumors don't affect trust

### Verify Trust Updates:
```bash
# Check user stats
curl http://localhost:5000/admin/status | jq '.users'
```

---

## Test Suite 7: Forgetting Factor

### Scenario: Verify Trust Decay

1. Create a user with high trust (3.5)
2. Wait for audit cycle OR manually apply decay
3. Check that trust drifts toward mean (2.5)

### Formula:
```
newScore = mean + (oldScore - mean) × λ
where λ = 0.95
```

### Example:
```
Initial: 3.5
After 1 cycle: 2.5 + (3.5 - 2.5) × 0.95 = 3.45
After 2 cycles: 2.5 + (3.45 - 2.5) × 0.95 = 3.4025
```

---

## Test Suite 8: Archival System (4-Month Cleanup)

### Scenario: Auto-Archive Old Rumors

1. Create rumors with fake timestamps (4+ months old)
2. Run archival job:

```bash
# Edit rumor createdAt in data/rumors.json
# Set to 5 months ago

curl -X POST http://localhost:5000/admin/archival/trigger
```

### Expected Outcomes:
- ✓ Rumors > 4 months are archived
- ✓ Trust scores from archived rumors are preserved
- ✓ Orphaned votes are cleaned up
- ✓ Archived rumors hidden from feed

---

## Test Suite 9: Full Integration Test

### Complete User Journey

```bash
#!/bin/bash

# 1. Register User
TOKEN_RESPONSE=$(curl -X POST http://localhost:5000/auth/register-token ...)
TOKEN_ID=$(echo $TOKEN_RESPONSE | jq -r '.user.tokenId')

# 2. Post Rumor
RUMOR_RESPONSE=$(curl -X POST http://localhost:5000/rumors \
  -H "X-Token-ID: $TOKEN_ID" \
  -H "X-Signature: $SIGNATURE" \
  -d '{"content": "Test rumor", "category": "test"}')
RUMOR_ID=$(echo $RUMOR_RESPONSE | jq -r '.rumor.id')

# 3. Vote on Rumor
curl -X POST http://localhost:5000/rumors/$RUMOR_ID/vote \
  -H "X-Token-ID: $TOKEN_ID" \
  -H "X-Signature: $SIGNATURE" \
  -d '{"voteType": "CONFIRM", "feedback": "Detailed evidence here"}'

# 4. Check Rumor State
curl http://localhost:5000/rumors/$RUMOR_ID

# 5. Simulate Time Passing (wait 24 hours or trigger audit)
curl -X POST http://localhost:5000/admin/audit/trigger

# 6. Verify Trust Update
curl http://localhost:5000/admin/status | jq '.users'
```

---

## Test Suite 10: Edge Cases & Error Handling

### Test Invalid Inputs

```bash
# 1. Empty content
curl -X POST http://localhost:5000/rumors \
  -H "X-Token-ID: $TOKEN" \
  -H "X-Signature: $SIG" \
  -d '{"content": ""}'
# Expected: 400 error

# 2. Short feedback
curl -X POST http://localhost:5000/rumors/$ID/vote \
  -H "X-Token-ID: $TOKEN" \
  -H "X-Signature: $SIG" \
  -d '{"voteType": "CONFIRM", "feedback": "yes"}'
# Expected: 400 error (min 10 chars)

# 3. Invalid vote type
curl -X POST http://localhost:5000/rumors/$ID/vote \
  -H "X-Token-ID: $TOKEN" \
  -H "X-Signature: $SIG" \
  -d '{"voteType": "MAYBE", "feedback": "not sure about this"}'
# Expected: 400 error

# 4. Duplicate vote
# Vote twice on same rumor
# Expected: 400 error

# 5. Invalid token
curl -X POST http://localhost:5000/rumors \
  -H "X-Token-ID: fake-token" \
  -H "X-Signature: fake-sig" \
  -d '{"content": "test"}'
# Expected: 401 error
```

---

## Performance & Load Testing

### Scenario: Stress Test

```bash
# Use Apache Bench or similar
ab -n 1000 -c 10 -H "X-Token-ID: $TOKEN" \
   -H "X-Signature: $SIG" \
   http://localhost:5000/rumors

# Monitor:
# - Response times
# - Memory usage
# - CPU usage
# - File I/O (JSON writes)
```

---

## Monitoring & Debugging

### Check System Status
```bash
curl http://localhost:5000/admin/status | jq '.'
```

### Fields to Monitor:
- `users.totalUsers` - Growing user base
- `rumors.byState.PROBATION` - Active swarm detection
- `gatekeeper.currentThreshold` - Dynamic threshold
- `semanticJudge.penalizedVotes` - Quality filtering
- `antiCollusion.detectedRings` - Collusion rings
- `retroactiveAudit.pendingAudit` - Pending audits

### Check Logs
```bash
tail -f logs/unitea.log  # If logging is enabled
```

---

## Automated Test Script

Create `test.sh`:

```bash
#!/bin/bash

BASE_URL="http://localhost:5000"

echo "=== Testing UniTea System ==="

# Test 1: Server Health
echo "[1/10] Testing server health..."
curl -s $BASE_URL/ | jq '.name'

# Test 2: Public Key Retrieval
echo "[2/10] Testing public key..."
curl -s $BASE_URL/auth/public-key | jq '.n'

# Test 3: Rumor Listing
echo "[3/10] Testing rumor listing..."
curl -s $BASE_URL/rumors | jq '.count'

# Test 4: System Status
echo "[4/10] Testing admin status..."
curl -s $BASE_URL/admin/status | jq '.users.totalUsers'

# ... Continue for all features

echo "=== All Tests Complete ==="
```

---

## Success Criteria

Your system is working correctly if:

1. ✅ Authentication requires valid university email
2. ✅ Swarm attacks trigger PROBATION state
3. ✅ Generic feedback gets reduced weight
4. ✅ Coordinated voters are detected and penalized
5. ✅ Audit cycle updates trust scores correctly
6. ✅ Trust scores decay toward 2.5 over time
7. ✅ Old rumors are archived after 4 months
8. ✅ All endpoints return appropriate errors
9. ✅ System handles concurrent requests
10. ✅ State machines work correctly (NEUTRAL → PROBATION → FINALIZED)

---

## Troubleshooting

### Issue: Votes not getting semantic weights

**Solution**: Ensure minimum cluster size (3 votes) is met.

### Issue: Audit cycle not running

**Solution**: Check cron schedule and manually trigger for testing.

### Issue: Collusion not detected

**Solution**: Ensure users have voted on 5+ shared rumors.

### Issue: Trust scores not updating

**Solution**: Verify audit cycle has run and rumors are > 24 hours old.

---

## Next Steps

1. **Add Unit Tests**: Write Jest/Mocha tests for each module
2. **Add Integration Tests**: Automate the scenarios above
3. **Load Testing**: Use Artillery or k6 for production readiness
4. **Security Audit**: Test for common vulnerabilities
5. **Performance Profiling**: Optimize hot paths

---

## Conclusion

This testing guide covers all features described in the UniTea technical report. Each test validates a specific component of the trust system, from blind signatures to semantic analysis to retroactive auditing.

For automated testing, consider creating a test suite using:
- **Jest** for unit tests
- **Supertest** for API integration tests
- **Artillery** for load testing

Happy Testing! 🎉
