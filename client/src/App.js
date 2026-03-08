import React, { useEffect, useState } from "react";
import {
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  Grid,
  Stack,
  LinearProgress,
} from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import { saveAs } from "file-saver";

const API_URL = process.env.REACT_APP_API_URL;

export async function fetchData() {
  try {
    const [accountsResp, businessUnitsResp] = await Promise.all([
      fetch(`${API_URL}/accounts`),
      fetch(`${API_URL}/business_units`),
    ]);
    const [accountsData, businessUnitsData] = await Promise.all([
      accountsResp.json(),
      businessUnitsResp.json(),
    ]);

    return {
      acc: accountsData.data,
      bu: businessUnitsData.data,
    };
  } catch (error) {
    console.error("Error fetching data:", error);
  }
}

const App = () => {
  const [accounts, setAccounts] = useState([]);
  const [businessUnits, setBusinessUnits] = useState([]);
  const [selectedAccount, setSelectedAccount] = useState("");
  const [selectedBusinessUnit, setSelectedBusinessUnit] = useState("");

  const [loading, setLoading] = useState(false);
  const [rowData, setRowData] = useState([]);

  const columns = [
    { field: "account_name", headerName: "Account", width: 150 },
    {
      field: "business_unit",
      headerName: "Business Unit",
      width: 150,
    },
    { field: "currency", headerName: "Currency", width: 120 },
    { field: "year", headerName: "Year", width: 120 },
    { field: "scenario", headerName: "Scenario", width: 120 },
    { field: "Jan", headerName: "Jan", width: 120 },
    { field: "Feb", headerName: "Feb", width: 120 },
    { field: "Mar", headerName: "Mar", width: 120 },
    { field: "Apr", headerName: "Apr", width: 120 },
    { field: "May", headerName: "May", width: 120 },
    { field: "Jun", headerName: "Jun", width: 120 },
    { field: "Jul", headerName: "Jul", width: 120 },
    { field: "Aug", headerName: "Aug", width: 120 },
    { field: "Sep", headerName: "Sep", width: 120 },
    { field: "Oct", headerName: "Oct", width: 120 },
    { field: "Nov", headerName: "Nov", width: 120 },
    { field: "Dec", headerName: "Dec", width: 120 },
  ];

  useEffect(() => {
    fetchData().then(({ acc, bu }) => {
      setAccounts(acc);
      setBusinessUnits(bu);
    });
  }, []);

  useEffect(() => {
    if (selectedAccount) {
      setSelectedBusinessUnit("");
    }
  }, [selectedAccount]);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!selectedAccount || !selectedBusinessUnit) return;
    setRowData([]);
    setLoading(true);

    const response = await fetch(
      `${API_URL}/finance_data?account=${selectedAccount}&business_unit=${selectedBusinessUnit}`
    );
    const { data } = await response.json();
    setRowData(data);
    setLoading(false);
  };

  const handleExport = () => {
    const csvData = columns.map((c) => `"${c.headerName}"`).join(",") + "\n" +
      rowData.map((r) => columns.map((c) => `"${r[c.field] || ''}"`).join(",")).join("\n");
    
    const blob = new Blob([csvData], { type: "text/csv;charset=utf-8" });
    saveAs(blob, "financial_data.csv");
  };

  return (
    <div style={{ padding: "20px" }}>
      <h1>Financial Data Viewer</h1>
      
      <form onSubmit={handleSubmit}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} sm={4}>
            <FormControl fullWidth>
              <InputLabel>Account</InputLabel>
              <Select
                value={selectedAccount}
                onChange={(e) => setSelectedAccount(e.target.value)}
                label="Account"
              >
                {accounts.map((account) => (
                  <MenuItem key={account.account_id} value={account.account_name}>
                    {account.account_name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          
          <Grid item xs={12} sm={4}>
            <FormControl fullWidth>
              <InputLabel>Business Unit</InputLabel>
              <Select
                value={selectedBusinessUnit}
                onChange={(e) => setSelectedBusinessUnit(e.target.value)}
                label="Business Unit"
              >
                {businessUnits.map((bu) => (
                  <MenuItem key={bu.business_unit_id} value={bu.business_unit_name}>
                    {bu.business_unit_name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          
          <Grid item xs={12} sm={4}>
            <Stack direction="row" spacing={2}>
              <Button 
                type="submit" 
                variant="contained" 
                disabled={!selectedAccount || !selectedBusinessUnit}
              >
                Load Data
              </Button>
              <Button 
                variant="outlined" 
                onClick={handleExport}
                disabled={rowData.length === 0}
              >
                Export CSV
              </Button>
            </Stack>
          </Grid>
        </Grid>
      </form>

      {loading && <LinearProgress style={{ margin: "20px 0" }} />}

      {rowData.length > 0 && (
        <div style={{ height: 600, width: "100%", marginTop: "20px" }}>
          <DataGrid
            rows={rowData}
            columns={columns}
            getRowId={(row) => row.id || Math.random()}
            pageSize={10}
            rowsPerPageOptions={[10]}
          />
        </div>
      )}
    </div>
  );
};

export default App;