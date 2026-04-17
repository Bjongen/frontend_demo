import { useState } from "react";
import {
  Box,
  Button,
  CircularProgress,
  Alert,
  Typography,
  Chip,
} from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import DownloadIcon from "@mui/icons-material/Download";
import "./index.css";

const theme = createTheme({ /* your existing theme */ });

const API_BASE_URL = "http://localhost:8080";   // ← Change if needed

export default function App() {
  const [rows, setRows] = useState([]);
  const [columns, setColumns] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [rowCount, setRowCount] = useState(0);
  const [token, setToken] = useState(null);

  const buildGrid = (data) => {
    const array = Array.isArray(data) ? data : [data];
    const cols = Object.keys(array[0] || {}).map((key) => ({
      field: key,
      headerName: key.charAt(0).toUpperCase() + key.slice(1),
      flex: 1,
      minWidth: 130,
    }));

    const rowsWithId = array.map((item, index) => ({
      id: item.id ?? index,
      ...item,
    }));

    setColumns(cols);
    setRows(rowsWithId);
    setRowCount(rowsWithId.length);
  };

  const handleFetch = async () => {
    setLoading(true);
    setError(null);

    try {
      // Step 1: Login to get token
      const loginRes = await fetch(`${API_BASE_URL}/login`, {
        method: "GET",
      });

      if (!loginRes.ok) throw new Error("Login failed");

      const jwtToken = await loginRes.text();   // Your /login returns plain token string
      setToken(jwtToken);

      // Step 2: Call /data with the token
      const dataRes = await fetch(`${API_BASE_URL}/data`, {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${jwtToken}`,           // Your backend expects full "Bearer ..." ? Check!
          "Content-Type": "application/json",
        },
      });

      if (!dataRes.ok) throw new Error(`Data fetch failed: ${dataRes.status}`);

      const result = await dataRes.json();

      buildGrid(result);
    } catch (err) {
      setError(err.message);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ThemeProvider theme={theme}>
      <Box sx={{ minHeight: "100vh", backgroundColor: "#0f1117", p: 4 }}>
        <Box sx={{ maxWidth: 1100, margin: "0 auto" }}>
          {/* Header */}
          <Box sx={{ mb: 4 }}>
            <Typography variant="h5" sx={{ fontWeight: 500, color: "#e2e8f0" }}>
              Data Explorer
            </Typography>
            <Typography variant="body2" sx={{ color: "#64748b", mt: 0.5 }}>
              Login → Fetch Protected Data
            </Typography>
          </Box>

          {/* Toolbar */}
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              backgroundColor: "#181c27",
              border: "1px solid #1e2535",
              borderRadius: 3,
              px: 2.5,
              py: 2,
              mb: 2,
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
              <Button
                variant="contained"
                onClick={handleFetch}
                disabled={loading}
                startIcon={loading ? <CircularProgress size={15} color="inherit" /> : null}
                sx={{ backgroundColor: "#6366f1", "&:hover": { backgroundColor: "#4f46e5" } }}
              >
                {loading ? "Fetching..." : "Login & Fetch Data"}
              </Button>

              {rowCount > 0 && (
                <Chip
                  label={`${rowCount} records`}
                  size="small"
                  sx={{
                    backgroundColor: "#1e2535",
                    color: "#94a3b8",
                    fontSize: 12,
                    border: "1px solid #2d3748",
                  }}
                />
              )}
            </Box>
          </Box>

          {/* Error */}
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          {/* Data Grid */}
          {rows.length > 0 && (
            <Box sx={{ height: 560 }}>
              <DataGrid
                rows={rows}
                columns={columns}
                pageSizeOptions={[10, 25, 50]}
                initialState={{
                  pagination: { paginationModel: { pageSize: 10 } },
                }}
              />
            </Box>
          )}

          {/* Empty state */}
          {rows.length === 0 && !loading && !error && (
            <Box
              sx={{
                textAlign: "center",
                py: 10,
                backgroundColor: "#181c27",
                border: "1px dashed #1e2535",
                borderRadius: 3,
              }}
            >
              <Typography sx={{ color: "#334155", fontSize: 14 }}>
                Click "Login & Fetch Data" to start the demo
              </Typography>
            </Box>
          )}
        </Box>
      </Box>
    </ThemeProvider>
  );
}