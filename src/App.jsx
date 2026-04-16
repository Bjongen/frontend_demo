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

const theme = createTheme({
  palette: {
    mode: "dark",
    primary: { main: "#6366f1" },
    background: {
      default: "#0f1117",
      paper: "#181c27",
    },
    text: {
      primary: "#e2e8f0",
      secondary: "#94a3b8",
    },
  },
  typography: {
    fontFamily: "'DM Sans', sans-serif",
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          textTransform: "none",
          fontWeight: 500,
          fontSize: 14,
          padding: "8px 20px",
        },
      },
    },
    MuiDataGrid: {
      styleOverrides: {
        root: {
          border: "1px solid #1e2535",
          borderRadius: 12,
          backgroundColor: "#181c27",
          "& .MuiDataGrid-columnHeaders": {
            backgroundColor: "#1a1f2e",
            borderBottom: "1px solid #1e2535",
            fontSize: 13,
            color: "#94a3b8",
            textTransform: "uppercase",
            letterSpacing: "0.05em",
          },
          "& .MuiDataGrid-row": {
            borderBottom: "1px solid #1e2535",
            fontSize: 14,
            "&:hover": {
              backgroundColor: "#1e2535",
            },
          },
          "& .MuiDataGrid-cell": {
            borderBottom: "none",
            color: "#e2e8f0",
          },
          "& .MuiDataGrid-footerContainer": {
            borderTop: "1px solid #1e2535",
            backgroundColor: "#1a1f2e",
          },
          "& .MuiTablePagination-root": {
            color: "#94a3b8",
            fontSize: 13,
          },
        },
      },
    },
  },
});

export default function App() {
  const [rows, setRows] = useState([]);
  const [columns, setColumns] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [rowCount, setRowCount] = useState(0);

  const buildGrid = (data) => {
    const array = Array.isArray(data) ? data : [data];

    const cols = Object.keys(array[0]).map((key) => ({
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
    setRows([]);
    setColumns([]);
    setRowCount(0);

    try {
      // Replace this with your real API endpoint
      const response = await fetch("https://jsonplaceholder.typicode.com/todos");
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const result = await response.json();
      buildGrid(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
      <ThemeProvider theme={theme}>
        <Box sx={{ minHeight: "100vh", backgroundColor: "#0f1117", p: 4 }}>

          {/* Header */}
          <Box sx={{ maxWidth: 1100, margin: "0 auto" }}>
            <Box sx={{ mb: 4 }}>
              <Typography
                  variant="h5"
                  sx={{ fontWeight: 500, color: "#e2e8f0", letterSpacing: "-0.02em" }}
              >
                Data Explorer
              </Typography>
              <Typography variant="body2" sx={{ color: "#64748b", mt: 0.5 }}>
                Fetch and inspect API response data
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
                    startIcon={
                      loading ? <CircularProgress size={15} color="inherit" /> : null
                    }
                    sx={{ backgroundColor: "#6366f1", "&:hover": { backgroundColor: "#4f46e5" } }}
                >
                  {loading ? "Fetching..." : "Fetch data"}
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
                <Alert severity="error" sx={{ mb: 2, backgroundColor: "#2d1515", color: "#f87171", border: "1px solid #7f1d1d" }}>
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
                    No data yet — hit Fetch data to load results
                  </Typography>
                </Box>
            )}
          </Box>
        </Box>
      </ThemeProvider>
  );
}