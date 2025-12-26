// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract AuthorizationManager {
    address public immutable signer;
    mapping(bytes32 => bool) public usedAuthorizations;

    event AuthorizationConsumed(bytes32 indexed authorizationId);

    constructor(address _signer) {
        require(_signer != address(0), "Invalid signer");
        signer = _signer;
    }

    function verifyAuthorization(
        address vault,
        address recipient,
        uint256 amount,
        bytes32 authorizationId,
        bytes memory signature
    ) external returns (bool) {
        if (usedAuthorizations[authorizationId]) {
            return false;
        }

        bytes32 message = keccak256(abi.encodePacked(vault, recipient, amount, authorizationId));
        bytes32 ethSignedMessage = keccak256(abi.encodePacked("\x19Ethereum Signed Message:\n32", message));

        // Recover signer
        bytes32 r;
        bytes32 s;
        uint8 v;
        assembly {
            r := mload(add(signature, 32))
            s := mload(add(signature, 64))
            v := byte(0, mload(add(signature, 96)))
        }
        address recovered = ecrecover(ethSignedMessage, v, r, s);

        if (recovered != signer) {
            return false;
        }

        usedAuthorizations[authorizationId] = true;
        emit AuthorizationConsumed(authorizationId);
        return true;
    }
}