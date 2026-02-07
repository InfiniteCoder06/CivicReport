// SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.0;

contract CivicIssues {
    enum IssueStatus {
        Reported,       // 0
        UnderReview,    // 1
        InProgress,     // 2
        Resolved,       // 3
        Rejected        // 4
    }

    struct Issue {
        uint256 id;
        address reporter;
        string location;
        string description;
        string imageHash;
        IssueStatus status;
        uint256 timestamp;
        uint256 resolvedTimestamp;
    }

    address public admin;
    mapping(address => bool) public admins;
    mapping(uint256 => Issue) public issues;
    uint256 public issueCount = 0;

    event IssueReported(
        indexed uint256 issueId,
        indexed address reporter,
        string location,
        string description,
        string imageHash,
        uint256 timestamp
    );

    event IssueStatusUpdated(
        indexed uint256 issueId,
        indexed address updatedBy,
        uint8 newStatus,
        uint256 timestamp
    );

    event AdminAdded(indexed address admin);
    event AdminRemoved(indexed address admin);

    modifier onlyAdmin() {
        require(admins[msg.sender], "Only admin can call this function");
        _;
    }

    modifier issueExists(uint256 _issueId) {
        require(_issueId > 0 && _issueId <= issueCount, "Issue does not exist");
        _;
    }

    constructor(address _adminAddress) {
        require(_adminAddress != address(0), "Admin address cannot be zero");
        admin = _adminAddress;
        admins[_adminAddress] = true;
    }

    function reportIssue(
        string memory _location,
        string memory _description,
        string memory _imageHash
    ) external returns (uint256) {
        require(bytes(_location).length > 0, "Location cannot be empty");
        require(bytes(_description).length > 0, "Description cannot be empty");
        require(bytes(_imageHash).length > 0, "Image hash cannot be empty");

        issueCount++;

        issues[issueCount] = Issue({
            id: issueCount,
            reporter: msg.sender,
            location: _location,
            description: _description,
            imageHash: _imageHash,
            status: IssueStatus.Reported,
            timestamp: block.timestamp,
            resolvedTimestamp: 0
        });

        emit IssueReported(
            issueCount,
            msg.sender,
            _location,
            _description,
            _imageHash,
            block.timestamp
        );

        return issueCount;
    }

    function updateIssueStatus(uint256 _issueId, uint8 _newStatus)
        external
        onlyAdmin
        issueExists(_issueId)
    {
        require(_newStatus <= 4, "Invalid status");

        Issue storage issue = issues[_issueId];
        IssueStatus status = IssueStatus(_newStatus);

        if (status == IssueStatus.Resolved || status == IssueStatus.Rejected) {
            issue.resolvedTimestamp = block.timestamp;
        }

        issue.status = status;

        emit IssueStatusUpdated(_issueId, msg.sender, _newStatus, block.timestamp);
    }

    function getIssue(uint256 _issueId)
        external
        view
        issueExists(_issueId)
        returns (
            uint256 id,
            address reporter,
            string memory location,
            string memory description,
            string memory imageHash,
            uint8 status,
            uint256 timestamp
        )
    {
        Issue storage issue = issues[_issueId];
        return (
            issue.id,
            issue.reporter,
            issue.location,
            issue.description,
            issue.imageHash,
            uint8(issue.status),
            issue.timestamp
        );
    }

    function getIssueRange(uint256 _start, uint256 _count)
        external
        view
        returns (uint256[] memory)
    {
        require(_start > 0 && _start <= issueCount, "Invalid start index");
        require(_count > 0, "Count must be greater than 0");

        uint256 end = _start + _count;
        if (end > issueCount + 1) {
            end = issueCount + 1;
        }

        uint256[] memory result = new uint256[](end - _start);
        uint256 index = 0;

        for (uint256 i = _start; i < end; i++) {
            result[index] = i;
            index++;
        }

        return result;
    }

    function getIssueCount() external view returns (uint256) {
        return issueCount;
    }

    function addAdmin(address _newAdmin) external onlyAdmin {
        require(_newAdmin != address(0), "Admin address cannot be zero");
        require(!admins[_newAdmin], "Address is already admin");

        admins[_newAdmin] = true;
        emit AdminAdded(_newAdmin);
    }

    function removeAdmin(address _adminToRemove) external onlyAdmin {
        require(_adminToRemove != address(0), "Admin address cannot be zero");
        require(admins[_adminToRemove], "Address is not admin");
        require(_adminToRemove != admin, "Cannot remove original admin");

        admins[_adminToRemove] = false;
        emit AdminRemoved(_adminToRemove);
    }

    function isAdmin(address _address) external view returns (bool) {
        return admins[_address];
    }

    function getIssuesByStatus(uint8 _status)
        external
        view
        returns (uint256[] memory)
    {
        require(_status <= 4, "Invalid status");

        uint256 count = 0;
        for (uint256 i = 1; i <= issueCount; i++) {
            if (uint8(issues[i].status) == _status) {
                count++;
            }
        }

        uint256[] memory result = new uint256[](count);
        uint256 index = 0;

        for (uint256 i = 1; i <= issueCount; i++) {
            if (uint8(issues[i].status) == _status) {
                result[index] = i;
                index++;
            }
        }

        return result;
    }

    function getIssuesByReporter(address _reporter)
        external
        view
        returns (uint256[] memory)
    {
        uint256 count = 0;
        for (uint256 i = 1; i <= issueCount; i++) {
            if (issues[i].reporter == _reporter) {
                count++;
            }
        }

        uint256[] memory result = new uint256[](count);
        uint256 index = 0;

        for (uint256 i = 1; i <= issueCount; i++) {
            if (issues[i].reporter == _reporter) {
                result[index] = i;
                index++;
            }
        }

        return result;
    }
}
