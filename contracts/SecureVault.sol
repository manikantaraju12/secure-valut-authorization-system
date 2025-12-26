// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

interface IAuthorizationManager {
    function verifyAuthorization(
        address vault,
        address recipient,
        uint256 amount,
        bytes32 authorizationId,
        bytes memory signature
    ) external returns (bool);
}

contract SecureVault {
    IAuthorizationManager public immutable authManager;

    event Deposit(address indexed depositor, uint256 amount);
    event Withdrawal(address indexed recipient, uint256 amount, bytes32 indexed authorizationId);

    constructor(address _authManager) {
        require(_authManager != address(0), "Invalid auth manager");
        authManager = IAuthorizationManager(_authManager);
    }

    receive() external payable {
        emit Deposit(msg.sender, msg.value);
    }

    function withdraw(
        address recipient,
        uint256 amount,
        bytes32 authorizationId,
        bytes memory signature
    ) external {
        require(recipient != address(0), "Invalid recipient");
        require(amount > 0, "Invalid amount");
        require(address(this).balance >= amount, "Insufficient balance");

        bool isValid = authManager.verifyAuthorization(
            address(this),
            recipient,
            amount,
            authorizationId,
            signature
        );
        require(isValid, "Invalid authorization");

        payable(recipient).transfer(amount);
        emit Withdrawal(recipient, amount, authorizationId);
    }

    function getBalance() external view returns (uint256) {
        return address(this).balance;
    }
}