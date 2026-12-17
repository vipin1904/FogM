# FogM IAM Least-Privilege Policy Summary

FogM uses AWS SAM's scoped policy templates rather than wildcard (`*`) permissions:

1. **FogmApiFunction (`fogm-api-<env>`)**
   - `DynamoDBCrudPolicy` scoped strictly to `UsersTable`, `JourneysTable`, and `AlertsTable` ARNs.
   - `SNSPublishMessagePolicy` scoped strictly to `FogmAlertsTopic` ARN.
   - No S3, EC2, VPC, or IAM write permissions.

2. **FogmMonitorFunction (`fogm-monitor-<env>`)**
   - `DynamoDBReadPolicy` scoped strictly to `UsersTable` (read-only for notification preferences).
   - `DynamoDBCrudPolicy` scoped strictly to `JourneysTable` and `AlertsTable`.
   - `SNSPublishMessagePolicy` scoped strictly to `FogmAlertsTopic`.
   - Invoked only by the `FogmMonitorFunctionMonitorSchedule` EventBridge rule (`rate(5 minutes)`).
