/* eslint-disable @typescript-eslint/no-explicit-any */
import jsforce from "jsforce";

let connection: any = null;

export async function getSalesforceConnection(): Promise<any> {
  if (connection) {
    return connection;
  }

  const loginUrl = process.env.SALESFORCE_LOGIN_URL || "https://login.salesforce.com";

  connection = new jsforce.Connection({ loginUrl });

  const username = process.env.SALESFORCE_USERNAME;
  const password = process.env.SALESFORCE_PASSWORD;
  const securityToken = process.env.SALESFORCE_SECURITY_TOKEN;

  if (!username || !password) {
    throw new Error("Salesforce credentials not configured");
  }

  await connection.login(username, password + (securityToken || ""));

  return connection;
}

export async function syncDealsFromSalesforce(userId: string, salesforceUserId: string) {
  const conn = await getSalesforceConnection();

  // Query Opportunities from Salesforce
  const opportunities = await conn.query(`
    SELECT Id, Name, Amount, StageName, CloseDate, Account.BillingStreet
    FROM Opportunity
    WHERE OwnerId = '${salesforceUserId}'
    ORDER BY CloseDate DESC
    LIMIT 100
  `);

  return opportunities.records.map((opp: Record<string, unknown>) => ({
    salesforceId: opp.Id as string,
    userId,
    propertyAddress: (opp.Account as Record<string, unknown>)?.BillingStreet as string || "Address not available",
    dealValue: (opp.Amount as number) || 0,
    commission: ((opp.Amount as number) || 0) * 0.03,
    stage: mapSalesforceStage(opp.StageName as string),
    closedDate: opp.CloseDate ? new Date(opp.CloseDate as string) : null,
  }));
}

export async function syncLeadsFromSalesforce(userId: string, salesforceUserId: string) {
  const conn = await getSalesforceConnection();

  // Query Leads from Salesforce
  const leads = await conn.query(`
    SELECT Id, Name, LeadSource, Status, CreatedDate
    FROM Lead
    WHERE OwnerId = '${salesforceUserId}'
    ORDER BY CreatedDate DESC
    LIMIT 100
  `);

  return leads.records.map((lead: Record<string, unknown>) => ({
    salesforceId: lead.Id as string,
    userId,
    name: lead.Name as string,
    source: (lead.LeadSource as string) || "Unknown",
    status: mapSalesforceLeadStatus(lead.Status as string),
    responseTime: null, // Would need to calculate from activity history
  }));
}

export async function syncActivitiesFromSalesforce(userId: string, salesforceUserId: string) {
  const conn = await getSalesforceConnection();

  // Query Tasks from Salesforce
  const tasks = await conn.query(`
    SELECT Id, Subject, ActivityDate, Status, TaskSubtype
    FROM Task
    WHERE OwnerId = '${salesforceUserId}' AND Status = 'Completed'
    ORDER BY ActivityDate DESC
    LIMIT 100
  `);

  return tasks.records.map((task: Record<string, unknown>) => ({
    salesforceId: task.Id as string,
    userId,
    type: mapSalesforceTaskType(task.TaskSubtype as string),
    subject: task.Subject as string,
    completedAt: task.ActivityDate ? new Date(task.ActivityDate as string) : new Date(),
  }));
}

function mapSalesforceStage(sfStage: string): string {
  const stageMap: Record<string, string> = {
    "Prospecting": "Prospect",
    "Qualification": "Prospect",
    "Needs Analysis": "Prospect",
    "Value Proposition": "Under Contract",
    "Negotiation/Review": "Under Contract",
    "Closed Won": "Closed Won",
    "Closed Lost": "Closed Lost",
  };
  return stageMap[sfStage] || "Prospect";
}

function mapSalesforceLeadStatus(sfStatus: string): string {
  const statusMap: Record<string, string> = {
    "Open - Not Contacted": "New",
    "Working - Contacted": "Contacted",
    "Closed - Converted": "Converted",
    "Closed - Not Converted": "Lost",
  };
  return statusMap[sfStatus] || "New";
}

function mapSalesforceTaskType(taskSubtype: string): string {
  const typeMap: Record<string, string> = {
    "Call": "Call",
    "Email": "Email",
    "Task": "Appointment",
  };
  return typeMap[taskSubtype] || "Call";
}
