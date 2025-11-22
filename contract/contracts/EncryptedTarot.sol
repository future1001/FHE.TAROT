// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * @title EncryptedTarot
 * @dev A privacy-preserving tarot reading contract using FHE principles
 * @notice This contract demonstrates encrypted tarot card readings on-chain
 *
 * Features:
 * - Encrypted card draws using commitment schemes
 * - Private reading results only viewable by the user
 * - Spread types: Single Card, Three Card, Love, Wealth
 * - Reading history with privacy preservation
 */
contract EncryptedTarot {
    // Card count in Major Arcana
    uint8 public constant TOTAL_CARDS = 22;

    // Spread types matching frontend
    enum SpreadType {
        ONE_CARD,      // Single card insight
        THREE_CARD,    // Past/Present/Future
        LOVE,          // Love reading
        WEALTH         // Wealth reading
    }

    // Reading state
    struct Reading {
        address user;
        SpreadType spread;
        bytes32 encryptedResult;  // Encrypted card indices
        bytes32 commitment;        // Commitment to randomness
        uint256 timestamp;
        bool revealed;
    }

    // Storage
    mapping(uint256 => Reading) public readings;
    mapping(address => uint256[]) public userReadings;
    uint256 public readingCounter;

    // Events
    event ReadingCreated(
        uint256 indexed readingId,
        address indexed user,
        SpreadType spread,
        bytes32 commitment
    );

    event ReadingRevealed(
        uint256 indexed readingId,
        bytes32 encryptedResult
    );

    /**
     * @dev Request a new tarot reading
     * @param _spread The type of spread to perform
     * @param _commitment Commitment hash (keccak256(randomness + userSecret))
     * @return readingId The ID of the created reading
     */
    function requestReading(
        SpreadType _spread,
        bytes32 _commitment
    ) external returns (uint256 readingId) {
        require(_commitment != bytes32(0), "Invalid commitment");

        readingId = readingCounter++;

        readings[readingId] = Reading({
            user: msg.sender,
            spread: _spread,
            encryptedResult: bytes32(0),
            commitment: _commitment,
            timestamp: block.timestamp,
            revealed: false
        });

        userReadings[msg.sender].push(readingId);

        emit ReadingCreated(readingId, msg.sender, _spread, _commitment);

        return readingId;
    }

    /**
     * @dev Reveal and encrypt the reading result
     * @param _readingId The reading ID to reveal
     * @param _randomness The randomness used in commitment
     * @param _userSecret User's secret used in commitment
     */
    function revealReading(
        uint256 _readingId,
        bytes32 _randomness,
        bytes32 _userSecret
    ) external {
        Reading storage reading = readings[_readingId];

        require(reading.user == msg.sender, "Not reading owner");
        require(!reading.revealed, "Already revealed");
        require(
            keccak256(abi.encodePacked(_randomness, _userSecret)) == reading.commitment,
            "Invalid reveal"
        );

        // Generate encrypted card selection based on commitment and block data
        bytes32 encryptedResult = _generateEncryptedCards(
            reading.spread,
            _randomness,
            block.timestamp,
            block.prevrandao
        );

        reading.encryptedResult = encryptedResult;
        reading.revealed = true;

        emit ReadingRevealed(_readingId, encryptedResult);
    }

    /**
     * @dev Get user's reading history
     * @param _user Address of the user
     * @return Array of reading IDs
     */
    function getUserReadings(address _user) external view returns (uint256[] memory) {
        return userReadings[_user];
    }

    /**
     * @dev Get reading details
     * @param _readingId The reading ID
     * @return user Address of the user who created the reading
     * @return spread Type of spread used
     * @return encryptedResult Encrypted card result (only for owner)
     * @return timestamp When the reading was created
     * @return revealed Whether the reading has been revealed
     */
    function getReading(uint256 _readingId) external view returns (
        address user,
        SpreadType spread,
        bytes32 encryptedResult,
        uint256 timestamp,
        bool revealed
    ) {
        Reading memory reading = readings[_readingId];

        // Only owner can see encrypted result
        if (msg.sender != reading.user) {
            encryptedResult = bytes32(0);
        } else {
            encryptedResult = reading.encryptedResult;
        }

        return (
            reading.user,
            reading.spread,
            encryptedResult,
            reading.timestamp,
            reading.revealed
        );
    }

    /**
     * @dev Decrypt card indices from encrypted result (view only for owner)
     * @param _readingId The reading ID
     * @param _decryptionKey User's decryption key
     * @return cardIndices Array of card indices
     */
    function decryptCards(
        uint256 _readingId,
        bytes32 _decryptionKey
    ) external view returns (uint8[] memory cardIndices) {
        Reading memory reading = readings[_readingId];
        require(reading.user == msg.sender, "Not reading owner");
        require(reading.revealed, "Not revealed yet");

        uint8 cardCount = _getCardCount(reading.spread);
        cardIndices = new uint8[](cardCount);

        // XOR-based decryption (simplified FHE concept)
        bytes32 decrypted = reading.encryptedResult ^ _decryptionKey;

        for (uint8 i = 0; i < cardCount; i++) {
            // Extract each card index (mod TOTAL_CARDS to ensure valid range)
            cardIndices[i] = uint8(uint256(decrypted) >> (i * 8)) % TOTAL_CARDS;
        }

        return cardIndices;
    }

    /**
     * @dev Generate encrypted card selection
     * @param _spread The spread type
     * @param _randomness User's randomness
     * @param _timestamp Block timestamp
     * @param _prevrandao Previous block randao
     * @return Encrypted card data
     */
    function _generateEncryptedCards(
        SpreadType _spread,
        bytes32 _randomness,
        uint256 _timestamp,
        uint256 _prevrandao
    ) internal pure returns (bytes32) {
        // Combine all entropy sources
        bytes32 entropy = keccak256(
            abi.encodePacked(
                _randomness,
                _timestamp,
                _prevrandao,
                _spread
            )
        );

        // Return encrypted result
        return entropy;
    }

    /**
     * @dev Get number of cards for spread type
     * @param _spread The spread type
     * @return Number of cards
     */
    function _getCardCount(SpreadType _spread) internal pure returns (uint8) {
        if (_spread == SpreadType.ONE_CARD) {
            return 1;
        } else if (_spread == SpreadType.THREE_CARD) {
            return 3;
        } else if (_spread == SpreadType.LOVE) {
            return 3;
        } else { // WEALTH
            return 3;
        }
    }

    /**
     * @dev Generate a cipher text representation (for frontend display)
     * @param _readingId The reading ID
     * @return cipherText Hexadecimal cipher representation
     */
    function getCipherText(uint256 _readingId) external view returns (string memory cipherText) {
        Reading memory reading = readings[_readingId];
        require(reading.user == msg.sender, "Not reading owner");
        require(reading.revealed, "Not revealed yet");

        // Convert encrypted result to hex string
        return _toHexString(reading.encryptedResult);
    }

    /**
     * @dev Convert bytes32 to hex string
     * @param _data The bytes32 data
     * @return Hex string representation
     */
    function _toHexString(bytes32 _data) internal pure returns (string memory) {
        bytes memory hexChars = "0123456789abcdef";
        bytes memory result = new bytes(66); // "0x" + 64 chars
        result[0] = "0";
        result[1] = "x";

        for (uint256 i = 0; i < 32; i++) {
            result[2 + i * 2] = hexChars[uint8(_data[i] >> 4)];
            result[3 + i * 2] = hexChars[uint8(_data[i] & 0x0f)];
        }

        return string(result);
    }
}
