import { useState, useEffect, useRef } from 'react';
import {
  Box, Typography, Card, CardContent, CardHeader, Button, Grid,
  Table, TableHead, TableBody, TableRow, TableCell, Chip,
  Skeleton, Alert, CircularProgress, Divider,
} from '@mui/material';
import DownloadIcon from '@mui/icons-material/Download';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import TableViewIcon from '@mui/icons-material/TableView';
import { progressService } from '../../services/index.js';
import { useSelector } from 'react-redux';
import { selectCurrentUser } from '../../store/slices/authSlice.js';
import dayjs from 'dayjs';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

export default function Reports() {
  const user = useSelector(selectCurrentUser);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generatingPdf, setGeneratingPdf] = useState(false);

  useEffect(() => {
    progressService.getSummary().then(res => setSummary(res.data.data))
      .catch(console.error).finally(() => setLoading(false));
  }, []);

  const weekly = summary?.weekly || [];
  const monthly = summary?.monthly || [];

  const avgCalories = weekly.length > 0
    ? Math.round(weekly.reduce((s, d) => s + (d.caloriesConsumed || 0), 0) / weekly.length)
    : 0;
  const avgWater = weekly.length > 0
    ? (weekly.reduce((s, d) => s + (d.waterIntake || 0), 0) / weekly.length).toFixed(1)
    : 0;
  const avgAdherence = weekly.length > 0
    ? Math.round(weekly.reduce((s, d) => s + (d.adherence || 0), 0) / weekly.length)
    : 0;

  const exportCSV = () => {
    const headers = ['Date', 'Weight (kg)', 'Calories', 'Protein (g)', 'Water (L)', 'Steps', 'Adherence (%)'];
    const rows = monthly.map(p => [
      dayjs(p.date).format('DD/MM/YYYY'),
      p.weight || '', p.caloriesConsumed || '', p.proteinConsumed || '',
      p.waterIntake || '', p.steps || '', p.adherence || '',
    ]);
    const csv = [headers, ...rows].map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `nutri-assist-report-${dayjs().format('YYYY-MM-DD')}.csv`;
    a.click(); URL.revokeObjectURL(url);
  };

  const exportPDF = async () => {
    setGeneratingPdf(true);
    try {
      const doc = new jsPDF();

      // Header
      doc.setFillColor(46, 125, 50);
      doc.rect(0, 0, 210, 40, 'F');
      doc.setFontSize(22); doc.setTextColor(255, 255, 255); doc.setFont('helvetica', 'bold');
      doc.text('Nutri-Assist', 14, 20);
      doc.setFontSize(12); doc.setFont('helvetica', 'normal');
      doc.text('Nutrition Progress Report', 14, 30);

      // User info
      doc.setTextColor(0, 0, 0);
      doc.setFontSize(11); doc.setFont('helvetica', 'bold');
      doc.text('Report Details', 14, 52);
      doc.setFont('helvetica', 'normal'); doc.setFontSize(10);
      doc.text(`Name: ${user?.name || 'N/A'}`, 14, 60);
      doc.text(`Email: ${user?.email || 'N/A'}`, 14, 67);
      doc.text(`Generated: ${dayjs().format('DD MMMM YYYY, hh:mm A')}`, 14, 74);

      // Summary stats
      doc.setFont('helvetica', 'bold'); doc.setFontSize(11);
      doc.text('Weekly Summary (Last 7 Days)', 14, 88);
      doc.autoTable({
        startY: 93,
        head: [['Metric', 'Value']],
        body: [
          ['Avg Daily Calories', `${avgCalories} kcal`],
          ['Avg Water Intake', `${avgWater} L`],
          ['Avg Plan Adherence', `${avgAdherence}%`],
          ['Days Logged', weekly.length.toString()],
        ],
        theme: 'striped',
        headStyles: { fillColor: [46, 125, 50], textColor: 255, fontStyle: 'bold' },
        margin: { left: 14, right: 14 },
      });

      // Monthly table
      if (monthly.length > 0) {
        doc.setFont('helvetica', 'bold'); doc.setFontSize(11);
        doc.text('Monthly Progress (Last 30 Days)', 14, doc.lastAutoTable.finalY + 14);
        doc.autoTable({
          startY: doc.lastAutoTable.finalY + 18,
          head: [['Date', 'Weight', 'Calories', 'Water (L)', 'Steps', 'Adherence']],
          body: monthly.map(p => [
            dayjs(p.date).format('DD MMM'), p.weight ? `${parseFloat(p.weight).toFixed(1)} kg` : '—',
            p.caloriesConsumed ? `${p.caloriesConsumed} kcal` : '—',
            p.waterIntake ? `${parseFloat(p.waterIntake).toFixed(1)} L` : '—',
            p.steps ? p.steps.toLocaleString() : '—',
            p.adherence ? `${p.adherence}%` : '—',
          ]),
          theme: 'striped',
          headStyles: { fillColor: [102, 187, 106], textColor: 255, fontStyle: 'bold' },
          margin: { left: 14, right: 14 },
        });
      }

      // Footer
      const pages = doc.internal.getNumberOfPages();
      for (let i = 1; i <= pages; i++) {
        doc.setPage(i);
        doc.setFontSize(8); doc.setTextColor(150);
        doc.text(`Nutri-Assist • Page ${i} of ${pages}`, 14, doc.internal.pageSize.height - 8);
      }

      doc.save(`nutri-assist-report-${dayjs().format('YYYY-MM-DD')}.pdf`);
    } finally {
      setGeneratingPdf(false);
    }
  };

  return (
    <Box className="fade-in">
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h4" sx={{ fontFamily: "'Outfit', sans-serif", fontWeight: 800 }}>Reports</Typography>
          <Typography color="text.secondary">Download your nutrition reports</Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1.5 }}>
          <Button id="export-csv-btn" variant="outlined" startIcon={<TableViewIcon />} onClick={exportCSV} disabled={monthly.length === 0} sx={{ borderRadius: 2.5 }}>
            Export CSV
          </Button>
          <Button id="export-pdf-btn" variant="contained" startIcon={generatingPdf ? <CircularProgress size={16} color="inherit" /> : <PictureAsPdfIcon />}
            onClick={exportPDF} disabled={generatingPdf || monthly.length === 0} sx={{ borderRadius: 2.5 }}>
            {generatingPdf ? 'Generating...' : 'Download PDF'}
          </Button>
        </Box>
      </Box>

      {/* Weekly Summary Cards */}
      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        {[
          { label: 'Avg Daily Calories', value: `${avgCalories} kcal`, color: '#2E7D32', emoji: '🔥' },
          { label: 'Avg Water Intake', value: `${avgWater} L`, color: '#1565C0', emoji: '💧' },
          { label: 'Avg Plan Adherence', value: `${avgAdherence}%`, color: avgAdherence >= 80 ? '#2E7D32' : avgAdherence >= 50 ? '#F57F17' : '#C62828', emoji: '📊' },
          { label: 'Days Logged (Week)', value: weekly.length, color: '#6A1B9A', emoji: '📅' },
        ].map(card => (
          <Grid item xs={6} sm={3} key={card.label}>
            <Card>
              <CardContent sx={{ textAlign: 'center', py: 2.5 }}>
                <Typography sx={{ fontSize: 32, mb: 1 }}>{card.emoji}</Typography>
                {loading ? <Skeleton variant="text" width="60%" sx={{ mx: 'auto' }} /> : (
                  <Typography variant="h5" fontWeight={800} sx={{ color: card.color }}>{card.value}</Typography>
                )}
                <Typography variant="caption" color="text.secondary">{card.label}</Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Monthly table */}
      <Card>
        <CardHeader title="Monthly Progress Log (Last 30 Days)" titleTypographyProps={{ variant: 'h6', fontWeight: 700 }} />
        <CardContent sx={{ pt: 0, overflowX: 'auto' }}>
          {loading ? <Skeleton variant="rectangular" height={300} sx={{ borderRadius: 2 }} /> : monthly.length === 0 ? (
            <Alert severity="info" sx={{ borderRadius: 2 }}>No progress data yet. Start logging daily!</Alert>
          ) : (
            <Table size="small">
              <TableHead>
                <TableRow>
                  {['Date', 'Weight', 'Calories', 'Protein', 'Water', 'Steps', 'Adherence'].map(h => (
                    <TableCell key={h} sx={{ fontWeight: 700, fontSize: '0.75rem', textTransform: 'uppercase', color: 'text.secondary' }}>{h}</TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {monthly.slice().reverse().map((p, i) => (
                  <TableRow key={i} hover>
                    <TableCell>{dayjs(p.date).format('DD MMM')}</TableCell>
                    <TableCell>{p.weight ? `${parseFloat(p.weight).toFixed(1)} kg` : '—'}</TableCell>
                    <TableCell>{p.caloriesConsumed ? `${p.caloriesConsumed} kcal` : '—'}</TableCell>
                    <TableCell>{p.proteinConsumed ? `${p.proteinConsumed}g` : '—'}</TableCell>
                    <TableCell>{p.waterIntake ? `${parseFloat(p.waterIntake).toFixed(1)}L` : '—'}</TableCell>
                    <TableCell>{p.steps ? p.steps.toLocaleString() : '—'}</TableCell>
                    <TableCell>
                      {p.adherence ? (
                        <Chip label={`${p.adherence}%`} size="small"
                          sx={{ height: 20, fontSize: '10px', bgcolor: p.adherence >= 80 ? '#E8F5E9' : p.adherence >= 50 ? '#FFF8E1' : '#FFEBEE', color: p.adherence >= 80 ? '#2E7D32' : p.adherence >= 50 ? '#F57F17' : '#C62828', fontWeight: 700 }}
                        />
                      ) : '—'}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </Box>
  );
}
