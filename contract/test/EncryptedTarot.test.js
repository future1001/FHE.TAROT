const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("EncryptedTarot", function () {
  let encryptedTarot;
  let owner;
  let user1;
  let user2;

  beforeEach(async function () {
    [owner, user1, user2] = await ethers.getSigners();

    const EncryptedTarot = await ethers.getContractFactory("EncryptedTarot");
    encryptedTarot = await EncryptedTarot.deploy();
    await encryptedTarot.waitForDeployment();
  });

  describe("Deployment", function () {
    it("Should set the correct total cards", async function () {
      expect(await encryptedTarot.TOTAL_CARDS()).to.equal(22);
    });

    it("Should initialize reading counter to 0", async function () {
      expect(await encryptedTarot.readingCounter()).to.equal(0);
    });
  });

  describe("Request Reading", function () {
    it("Should create a reading with correct commitment", async function () {
      const randomness = ethers.randomBytes(32);
      const userSecret = ethers.randomBytes(32);
      const commitment = ethers.keccak256(
        ethers.concat([randomness, userSecret])
      );

      const tx = await encryptedTarot.connect(user1).requestReading(0, commitment);
      const receipt = await tx.wait();

      // Check event emission
      const event = receipt.logs.find(
        log => log.fragment && log.fragment.name === "ReadingCreated"
      );
      expect(event).to.not.be.undefined;

      // Verify reading counter incremented
      expect(await encryptedTarot.readingCounter()).to.equal(1);

      // Verify user readings
      const userReadings = await encryptedTarot.getUserReadings(user1.address);
      expect(userReadings.length).to.equal(1);
      expect(userReadings[0]).to.equal(0);
    });

    it("Should reject zero commitment", async function () {
      const zeroCommitment = ethers.ZeroHash;

      await expect(
        encryptedTarot.connect(user1).requestReading(0, zeroCommitment)
      ).to.be.revertedWith("Invalid commitment");
    });

    it("Should allow multiple readings for same user", async function () {
      const commitment1 = ethers.keccak256(ethers.toUtf8Bytes("test1"));
      const commitment2 = ethers.keccak256(ethers.toUtf8Bytes("test2"));

      await encryptedTarot.connect(user1).requestReading(0, commitment1);
      await encryptedTarot.connect(user1).requestReading(1, commitment2);

      const userReadings = await encryptedTarot.getUserReadings(user1.address);
      expect(userReadings.length).to.equal(2);
    });
  });

  describe("Reveal Reading", function () {
    let randomness;
    let userSecret;
    let commitment;
    let readingId;

    beforeEach(async function () {
      randomness = ethers.randomBytes(32);
      userSecret = ethers.randomBytes(32);
      commitment = ethers.keccak256(
        ethers.concat([randomness, userSecret])
      );

      const tx = await encryptedTarot.connect(user1).requestReading(0, commitment);
      await tx.wait();
      readingId = 0;
    });

    it("Should reveal reading with correct randomness", async function () {
      const tx = await encryptedTarot.connect(user1).revealReading(
        readingId,
        randomness,
        userSecret
      );
      const receipt = await tx.wait();

      // Check event emission
      const event = receipt.logs.find(
        log => log.fragment && log.fragment.name === "ReadingRevealed"
      );
      expect(event).to.not.be.undefined;

      // Verify reading is marked as revealed
      const reading = await encryptedTarot.connect(user1).getReading(readingId);
      expect(reading.revealed).to.be.true;
      expect(reading.encryptedResult).to.not.equal(ethers.ZeroHash);
    });

    it("Should reject reveal from non-owner", async function () {
      await expect(
        encryptedTarot.connect(user2).revealReading(
          readingId,
          randomness,
          userSecret
        )
      ).to.be.revertedWith("Not reading owner");
    });

    it("Should reject invalid randomness", async function () {
      const wrongRandomness = ethers.randomBytes(32);

      await expect(
        encryptedTarot.connect(user1).revealReading(
          readingId,
          wrongRandomness,
          userSecret
        )
      ).to.be.revertedWith("Invalid reveal");
    });

    it("Should reject double reveal", async function () {
      await encryptedTarot.connect(user1).revealReading(
        readingId,
        randomness,
        userSecret
      );

      await expect(
        encryptedTarot.connect(user1).revealReading(
          readingId,
          randomness,
          userSecret
        )
      ).to.be.revertedWith("Already revealed");
    });
  });

  describe("Privacy Features", function () {
    let randomness;
    let userSecret;
    let commitment;
    let readingId;

    beforeEach(async function () {
      randomness = ethers.randomBytes(32);
      userSecret = ethers.randomBytes(32);
      commitment = ethers.keccak256(
        ethers.concat([randomness, userSecret])
      );

      const tx = await encryptedTarot.connect(user1).requestReading(0, commitment);
      await tx.wait();
      readingId = 0;

      await encryptedTarot.connect(user1).revealReading(
        readingId,
        randomness,
        userSecret
      );
    });

    it("Should hide encrypted result from non-owners", async function () {
      const reading = await encryptedTarot.connect(user2).getReading(readingId);
      expect(reading.encryptedResult).to.equal(ethers.ZeroHash);
    });

    it("Should show encrypted result to owner", async function () {
      const reading = await encryptedTarot.connect(user1).getReading(readingId);
      expect(reading.encryptedResult).to.not.equal(ethers.ZeroHash);
    });

    it("Should allow owner to get cipher text", async function () {
      const cipherText = await encryptedTarot.connect(user1).getCipherText(readingId);
      expect(cipherText).to.match(/^0x[0-9a-f]{64}$/i);
    });

    it("Should prevent non-owner from getting cipher text", async function () {
      await expect(
        encryptedTarot.connect(user2).getCipherText(readingId)
      ).to.be.revertedWith("Not reading owner");
    });
  });

  describe("Decrypt Cards", function () {
    let randomness;
    let userSecret;
    let commitment;
    let readingId;
    let decryptionKey;

    beforeEach(async function () {
      randomness = ethers.randomBytes(32);
      userSecret = ethers.randomBytes(32);
      commitment = ethers.keccak256(
        ethers.concat([randomness, userSecret])
      );
      decryptionKey = randomness; // Simplified: use randomness as decryption key

      const tx = await encryptedTarot.connect(user1).requestReading(0, commitment);
      await tx.wait();
      readingId = 0;

      await encryptedTarot.connect(user1).revealReading(
        readingId,
        randomness,
        userSecret
      );
    });

    it("Should decrypt cards for owner", async function () {
      const cardIndices = await encryptedTarot.connect(user1).decryptCards(
        readingId,
        decryptionKey
      );

      expect(cardIndices.length).to.equal(1); // ONE_CARD spread
      expect(cardIndices[0]).to.be.lessThan(22); // Valid card index
    });

    it("Should return correct number of cards for THREE_CARD spread", async function () {
      const randomness2 = ethers.randomBytes(32);
      const userSecret2 = ethers.randomBytes(32);
      const commitment2 = ethers.keccak256(
        ethers.concat([randomness2, userSecret2])
      );
      const tx = await encryptedTarot.connect(user1).requestReading(1, commitment2); // THREE_CARD
      await tx.wait();

      await encryptedTarot.connect(user1).revealReading(1, randomness2, userSecret2);

      const cardIndices = await encryptedTarot.connect(user1).decryptCards(
        1,
        randomness2
      );

      expect(cardIndices.length).to.equal(3);
    });

    it("Should reject decryption from non-owner", async function () {
      await expect(
        encryptedTarot.connect(user2).decryptCards(readingId, decryptionKey)
      ).to.be.revertedWith("Not reading owner");
    });
  });

  describe("Spread Types", function () {
    it("Should support ONE_CARD spread", async function () {
      const commitment = ethers.keccak256(ethers.toUtf8Bytes("test"));
      await encryptedTarot.connect(user1).requestReading(0, commitment);

      const reading = await encryptedTarot.connect(user1).getReading(0);
      expect(reading.spread).to.equal(0); // ONE_CARD
    });

    it("Should support THREE_CARD spread", async function () {
      const commitment = ethers.keccak256(ethers.toUtf8Bytes("test"));
      await encryptedTarot.connect(user1).requestReading(1, commitment);

      const reading = await encryptedTarot.connect(user1).getReading(0);
      expect(reading.spread).to.equal(1); // THREE_CARD
    });

    it("Should support LOVE spread", async function () {
      const commitment = ethers.keccak256(ethers.toUtf8Bytes("test"));
      await encryptedTarot.connect(user1).requestReading(2, commitment);

      const reading = await encryptedTarot.connect(user1).getReading(0);
      expect(reading.spread).to.equal(2); // LOVE
    });

    it("Should support WEALTH spread", async function () {
      const commitment = ethers.keccak256(ethers.toUtf8Bytes("test"));
      await encryptedTarot.connect(user1).requestReading(3, commitment);

      const reading = await encryptedTarot.connect(user1).getReading(0);
      expect(reading.spread).to.equal(3); // WEALTH
    });
  });
});
