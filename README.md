# Authorization‑Governed Vault System

## (Task – Blockchain)

---

###   
This project is built as part of the **Authorization‑Governed Vault System** task.  

This system focuses on **secure withdrawals**, **clear separation of responsibilities**, and **replay‑safe authorization**, just like real‑world Web3 protocols.

---

##  What is this project about?

In many real blockchain systems:
- One contract **holds funds**
- Another contract **decides who is allowed to withdraw**

This project follows the same idea.

### We have **two smart contracts**:

1. **SecureVault**
   - Holds ETH
   - Accepts deposits from anyone
   - Sends ETH only after permission is confirmed

2. **AuthorizationManager**
   - Verifies off‑chain generated permissions
   - Ensures each authorization is used **only once**
   - Prevents replay attacks

The vault **never verifies signatures itself**.  
It fully depends on the AuthorizationManager.

This separation improves:
- Security
- Readability
- Audit clarity

---

##  Core Design Idea 

The flow is:

1. Someone deposits ETH into the vault
2. Off‑chain, an **authorized signer** creates a permission
3. That permission includes:
   - Vault address
   - Network chain ID
   - Recipient address
   - Amount
   - Unique nonce
4. The recipient submits this permission to the vault
5. Vault asks AuthorizationManager → “Is this valid?”
6. AuthorizationManager:
   - Verifies signature
   - Checks replay protection
   - Marks authorization as consumed
7. Vault transfers ETH

Every authorization works **exactly once**.

---

##  Repository Structure

```
/
├─ contracts/
│  ├─ SecureVault.sol
│  └─ AuthorizationManager.sol
├─ scripts/
│  └─ deploy.js
├─ tests/
│  └─ system.spec.js
├─ docker/
│  ├─ Dockerfile
│  └─ entrypoint.sh
├─ docker-compose.yml
├─ screenshots/
│  ├─ 01_tests_passing.png
│  └─ 02_contract_deployment.png
└─ README.md
```

Everything required by the task exists clearly and cleanly.

---

##  AuthorizationManager Contract

**Responsibilities:**
- Validate withdrawal permissions
- Verify ECDSA signatures
- Track used authorizations
- Prevent duplicate withdrawals

**Key Security Points:**
- Authorization hash binds:
  - Chain ID
  - Vault address
  - Recipient
  - Amount
  - Nonce
- Replay protection using `mapping(bytes32 => bool)`
- Every authorization works exactly once and is permanently invalidated after use

If the same authorization is reused → transaction **reverts**.

---

##  SecureVault Contract

**Responsibilities:**
- Hold ETH
- Accept deposits from anyone
- Ask AuthorizationManager for permission
- Transfer ETH only after approval

**Important Rules:**
- Vault never verifies signatures
- State updates happen **before** ETH transfer
- Balance can never become negative
- Unauthorized calls always revert

---

##  Automated Tests

Minimal but strong automated tests are included.

### What is tested:
- ✅ Valid authorization allows withdrawal
- ❌ Reused authorization is rejected (replay protection)

Run tests locally:
```bash
npx hardhat test
```

### Test Proof Screenshot:
![Tests Passing](screenshots/01_tests_passing.png)

---

##  Docker & Deployment (Very Important)

This project is fully **Dockerized**.

### What happens when running docker‑compose:

```bash
docker-compose up --build
```

1. A local Hardhat blockchain starts
2. AuthorizationManager is deployed
3. SecureVault is deployed with correct reference
4. Deployed addresses are printed in logs
5. RPC endpoint is exposed on port `8545`

### Deployment Proof Screenshot:
![Deployment](screenshots/02_contract_deployment.png)

This setup is **fully reproducible** and requires **no manual steps**.

---

##  Docker Image

The Docker image is publicly available and can be pulled directly:

```bash
docker pull rushi5706/authorization-governed-vault:latest
```


---

##  Security & Invariants

This system guarantees:

- Permissions are enforced **exactly once**
- No duplicate withdrawals
- No unauthorized fund movement
- Deterministic behavior under repeated calls
- Clear separation of trust boundaries

Common mistakes like:
- Signature reuse
- Transfer before state update
- Missing replay protection

 **All avoided**

---

##  Final Notes 

I faced multiple small issues while building this project, especially around:
- Signature formats
- Hardhat + Ethers compatibility
- Docker reproducibility

But fixing them helped me deeply understand:
- How real authorization systems work
- Why replay protection is critical
- Why contracts must stay minimal and focused



