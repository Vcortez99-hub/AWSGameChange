"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.darkTheme = exports.colors = exports.theme = void 0;
const styles_1 = require("@mui/material/styles");
const styles_2 = require("@mui/material/styles");
// Custom color palette
const colors = {
    primary: {
        50: '#e3f2fd',
        100: '#bbdefb',
        200: '#90caf9',
        300: '#64b5f6',
        400: '#42a5f5',
        500: '#2196f3',
        600: '#1e88e5',
        700: '#1976d2',
        800: '#1565c0',
        900: '#0d47a1',
    },
    secondary: {
        50: '#fce4ec',
        100: '#f8bbd9',
        200: '#f48fb1',
        300: '#f06292',
        400: '#ec407a',
        500: '#e91e63',
        600: '#d81b60',
        700: '#c2185b',
        800: '#ad1457',
        900: '#880e4f',
    },
    success: {
        50: '#e8f5e8',
        100: '#c8e6c9',
        200: '#a5d6a7',
        300: '#81c784',
        400: '#66bb6a',
        500: '#4caf50',
        600: '#43a047',
        700: '#388e3c',
        800: '#2e7d32',
        900: '#1b5e20',
    },
    warning: {
        50: '#fff3e0',
        100: '#ffe0b2',
        200: '#ffcc80',
        300: '#ffb74d',
        400: '#ffa726',
        500: '#ff9800',
        600: '#fb8c00',
        700: '#f57c00',
        800: '#ef6c00',
        900: '#e65100',
    },
    error: {
        50: '#ffebee',
        100: '#ffcdd2',
        200: '#ef9a9a',
        300: '#e57373',
        400: '#ef5350',
        500: '#f44336',
        600: '#e53935',
        700: '#d32f2f',
        800: '#c62828',
        900: '#b71c1c',
    },
    info: {
        50: '#e1f5fe',
        100: '#b3e5fc',
        200: '#81d4fa',
        300: '#4fc3f7',
        400: '#29b6f6',
        500: '#03a9f4',
        600: '#039be5',
        700: '#0288d1',
        800: '#0277bd',
        900: '#01579b',
    },
    gray: {
        50: '#fafafa',
        100: '#f5f5f5',
        200: '#eeeeee',
        300: '#e0e0e0',
        400: '#bdbdbd',
        500: '#9e9e9e',
        600: '#757575',
        700: '#616161',
        800: '#424242',
        900: '#212121',
    },
};
exports.colors = colors;
// Base theme options
const baseThemeOptions = {
    palette: {
        primary: {
            main: colors.primary[700],
            light: colors.primary[400],
            dark: colors.primary[800],
            contrastText: '#ffffff',
        },
        secondary: {
            main: colors.secondary[600],
            light: colors.secondary[400],
            dark: colors.secondary[800],
            contrastText: '#ffffff',
        },
        success: {
            main: colors.success[600],
            light: colors.success[400],
            dark: colors.success[800],
            contrastText: '#ffffff',
        },
        warning: {
            main: colors.warning[600],
            light: colors.warning[400],
            dark: colors.warning[800],
            contrastText: '#ffffff',
        },
        error: {
            main: colors.error[600],
            light: colors.error[400],
            dark: colors.error[800],
            contrastText: '#ffffff',
        },
        info: {
            main: colors.info[600],
            light: colors.info[400],
            dark: colors.info[800],
            contrastText: '#ffffff',
        },
        background: {
            default: colors.gray[50],
            paper: '#ffffff',
        },
        text: {
            primary: colors.gray[900],
            secondary: colors.gray[700],
            disabled: colors.gray[500],
        },
        divider: colors.gray[200],
        action: {
            active: colors.gray[600],
            hover: (0, styles_2.alpha)(colors.gray[600], 0.04),
            selected: (0, styles_2.alpha)(colors.gray[600], 0.08),
            disabled: colors.gray[400],
            disabledBackground: colors.gray[100],
        },
    },
    typography: {
        fontFamily: [
            'Roboto',
            '-apple-system',
            'BlinkMacSystemFont',
            '"Segoe UI"',
            '"Helvetica Neue"',
            'Arial',
            'sans-serif',
        ].join(','),
        h1: {
            fontSize: '2.5rem',
            fontWeight: 600,
            lineHeight: 1.2,
            letterSpacing: '-0.01562em',
        },
        h2: {
            fontSize: '2rem',
            fontWeight: 600,
            lineHeight: 1.2,
            letterSpacing: '-0.00833em',
        },
        h3: {
            fontSize: '1.75rem',
            fontWeight: 600,
            lineHeight: 1.2,
            letterSpacing: '0em',
        },
        h4: {
            fontSize: '1.5rem',
            fontWeight: 600,
            lineHeight: 1.2,
            letterSpacing: '0.00735em',
        },
        h5: {
            fontSize: '1.25rem',
            fontWeight: 600,
            lineHeight: 1.2,
            letterSpacing: '0em',
        },
        h6: {
            fontSize: '1.125rem',
            fontWeight: 600,
            lineHeight: 1.2,
            letterSpacing: '0.0075em',
        },
        subtitle1: {
            fontSize: '1rem',
            fontWeight: 500,
            lineHeight: 1.5,
            letterSpacing: '0.00938em',
        },
        subtitle2: {
            fontSize: '0.875rem',
            fontWeight: 500,
            lineHeight: 1.5,
            letterSpacing: '0.00714em',
        },
        body1: {
            fontSize: '1rem',
            fontWeight: 400,
            lineHeight: 1.5,
            letterSpacing: '0.00938em',
        },
        body2: {
            fontSize: '0.875rem',
            fontWeight: 400,
            lineHeight: 1.5,
            letterSpacing: '0.01071em',
        },
        button: {
            fontSize: '0.875rem',
            fontWeight: 500,
            lineHeight: 1.5,
            letterSpacing: '0.02857em',
            textTransform: 'none',
        },
        caption: {
            fontSize: '0.75rem',
            fontWeight: 400,
            lineHeight: 1.5,
            letterSpacing: '0.03333em',
        },
        overline: {
            fontSize: '0.75rem',
            fontWeight: 500,
            lineHeight: 1.5,
            letterSpacing: '0.08333em',
            textTransform: 'uppercase',
        },
    },
    shape: {
        borderRadius: 8,
    },
    spacing: 8,
    breakpoints: {
        values: {
            xs: 0,
            sm: 600,
            md: 960,
            lg: 1280,
            xl: 1920,
        },
    },
    shadows: [
        'none',
        '0px 1px 2px 0px rgba(0,0,0,0.05)',
        '0px 1px 3px 0px rgba(0,0,0,0.1), 0px 1px 2px 0px rgba(0,0,0,0.06)',
        '0px 4px 6px -1px rgba(0,0,0,0.1), 0px 2px 4px -1px rgba(0,0,0,0.06)',
        '0px 10px 15px -3px rgba(0,0,0,0.1), 0px 4px 6px -2px rgba(0,0,0,0.05)',
        '0px 20px 25px -5px rgba(0,0,0,0.1), 0px 10px 10px -5px rgba(0,0,0,0.04)',
        '0px 25px 50px -12px rgba(0,0,0,0.25)',
        '0px 25px 50px -12px rgba(0,0,0,0.25)',
        '0px 25px 50px -12px rgba(0,0,0,0.25)',
        '0px 25px 50px -12px rgba(0,0,0,0.25)',
        '0px 25px 50px -12px rgba(0,0,0,0.25)',
        '0px 25px 50px -12px rgba(0,0,0,0.25)',
        '0px 25px 50px -12px rgba(0,0,0,0.25)',
        '0px 25px 50px -12px rgba(0,0,0,0.25)',
        '0px 25px 50px -12px rgba(0,0,0,0.25)',
        '0px 25px 50px -12px rgba(0,0,0,0.25)',
        '0px 25px 50px -12px rgba(0,0,0,0.25)',
        '0px 25px 50px -12px rgba(0,0,0,0.25)',
        '0px 25px 50px -12px rgba(0,0,0,0.25)',
        '0px 25px 50px -12px rgba(0,0,0,0.25)',
        '0px 25px 50px -12px rgba(0,0,0,0.25)',
        '0px 25px 50px -12px rgba(0,0,0,0.25)',
        '0px 25px 50px -12px rgba(0,0,0,0.25)',
        '0px 25px 50px -12px rgba(0,0,0,0.25)',
        '0px 25px 50px -12px rgba(0,0,0,0.25)',
    ],
    transitions: {
        duration: {
            shortest: 150,
            shorter: 200,
            short: 250,
            standard: 300,
            complex: 375,
            enteringScreen: 225,
            leavingScreen: 195,
        },
        easing: {
            easeInOut: 'cubic-bezier(0.4, 0, 0.2, 1)',
            easeOut: 'cubic-bezier(0.0, 0, 0.2, 1)',
            easeIn: 'cubic-bezier(0.4, 0, 1, 1)',
            sharp: 'cubic-bezier(0.4, 0, 0.6, 1)',
        },
    },
    zIndex: {
        mobileStepper: 1000,
        fab: 1050,
        speedDial: 1050,
        appBar: 1100,
        drawer: 1200,
        modal: 1300,
        snackbar: 1400,
        tooltip: 1500,
    },
};
// Create the theme
exports.theme = (0, styles_1.createTheme)({
    ...baseThemeOptions,
    components: {
        MuiCssBaseline: {
            styleOverrides: {
                html: {
                    height: '100%',
                },
                body: {
                    height: '100%',
                    backgroundColor: colors.gray[50],
                },
                '#root': {
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                },
            },
        },
        MuiButton: {
            styleOverrides: {
                root: {
                    textTransform: 'none',
                    fontWeight: 500,
                    borderRadius: 8,
                    padding: '8px 16px',
                    boxShadow: 'none',
                    '&:hover': {
                        boxShadow: '0px 2px 4px rgba(0,0,0,0.1)',
                    },
                },
                containedPrimary: {
                    background: `linear-gradient(135deg, ${colors.primary[600]} 0%, ${colors.primary[700]} 100%)`,
                    '&:hover': {
                        background: `linear-gradient(135deg, ${colors.primary[700]} 0%, ${colors.primary[800]} 100%)`,
                    },
                },
            },
        },
        MuiCard: {
            styleOverrides: {
                root: {
                    borderRadius: 12,
                    border: `1px solid ${colors.gray[200]}`,
                    boxShadow: '0px 1px 3px rgba(0,0,0,0.05)',
                    transition: 'box-shadow 0.2s ease-in-out, transform 0.2s ease-in-out',
                    '&:hover': {
                        boxShadow: '0px 4px 12px rgba(0,0,0,0.1)',
                        transform: 'translateY(-2px)',
                    },
                },
            },
        },
        MuiCardHeader: {
            styleOverrides: {
                root: {
                    paddingBottom: 8,
                },
                title: {
                    fontSize: '1.125rem',
                    fontWeight: 600,
                },
                subheader: {
                    fontSize: '0.875rem',
                    color: colors.gray[600],
                },
            },
        },
        MuiChip: {
            styleOverrides: {
                root: {
                    fontWeight: 500,
                    borderRadius: 6,
                },
                colorPrimary: {
                    backgroundColor: (0, styles_2.alpha)(colors.primary[600], 0.1),
                    color: colors.primary[700],
                },
                colorSecondary: {
                    backgroundColor: (0, styles_2.alpha)(colors.secondary[600], 0.1),
                    color: colors.secondary[700],
                },
                colorSuccess: {
                    backgroundColor: (0, styles_2.alpha)(colors.success[600], 0.1),
                    color: colors.success[700],
                },
                colorWarning: {
                    backgroundColor: (0, styles_2.alpha)(colors.warning[600], 0.1),
                    color: colors.warning[700],
                },
                colorError: {
                    backgroundColor: (0, styles_2.alpha)(colors.error[600], 0.1),
                    color: colors.error[700],
                },
            },
        },
        MuiAppBar: {
            styleOverrides: {
                root: {
                    backgroundColor: '#ffffff',
                    color: colors.gray[900],
                    boxShadow: '0px 1px 3px rgba(0,0,0,0.05)',
                    borderBottom: `1px solid ${colors.gray[200]}`,
                },
            },
        },
        MuiDrawer: {
            styleOverrides: {
                paper: {
                    borderRight: `1px solid ${colors.gray[200]}`,
                    backgroundColor: '#ffffff',
                },
            },
        },
        MuiListItemButton: {
            styleOverrides: {
                root: {
                    borderRadius: 8,
                    margin: '2px 8px',
                    '&.Mui-selected': {
                        backgroundColor: (0, styles_2.alpha)(colors.primary[600], 0.1),
                        color: colors.primary[700],
                        '&:hover': {
                            backgroundColor: (0, styles_2.alpha)(colors.primary[600], 0.15),
                        },
                    },
                    '&:hover': {
                        backgroundColor: (0, styles_2.alpha)(colors.gray[600], 0.04),
                    },
                },
            },
        },
        MuiTableHead: {
            styleOverrides: {
                root: {
                    backgroundColor: colors.gray[50],
                },
            },
        },
        MuiTableCell: {
            styleOverrides: {
                head: {
                    fontWeight: 600,
                    color: colors.gray[700],
                    borderBottom: `2px solid ${colors.gray[200]}`,
                },
                body: {
                    borderBottom: `1px solid ${colors.gray[100]}`,
                },
            },
        },
        MuiTextField: {
            styleOverrides: {
                root: {
                    '& .MuiOutlinedInput-root': {
                        borderRadius: 8,
                        '& fieldset': {
                            borderColor: colors.gray[300],
                        },
                        '&:hover fieldset': {
                            borderColor: colors.gray[400],
                        },
                        '&.Mui-focused fieldset': {
                            borderColor: colors.primary[600],
                        },
                    },
                },
            },
        },
        MuiAlert: {
            styleOverrides: {
                root: {
                    borderRadius: 8,
                },
                standardSuccess: {
                    backgroundColor: (0, styles_2.alpha)(colors.success[600], 0.1),
                    color: colors.success[800],
                },
                standardWarning: {
                    backgroundColor: (0, styles_2.alpha)(colors.warning[600], 0.1),
                    color: colors.warning[800],
                },
                standardError: {
                    backgroundColor: (0, styles_2.alpha)(colors.error[600], 0.1),
                    color: colors.error[800],
                },
                standardInfo: {
                    backgroundColor: (0, styles_2.alpha)(colors.info[600], 0.1),
                    color: colors.info[800],
                },
            },
        },
        MuiLinearProgress: {
            styleOverrides: {
                root: {
                    borderRadius: 4,
                    backgroundColor: colors.gray[200],
                },
            },
        },
        MuiTooltip: {
            styleOverrides: {
                tooltip: {
                    backgroundColor: colors.gray[800],
                    fontSize: '0.75rem',
                    borderRadius: 6,
                },
            },
        },
    },
});
// Export theme variants
exports.darkTheme = (0, styles_1.createTheme)({
    ...baseThemeOptions,
    palette: {
        ...baseThemeOptions.palette,
        mode: 'dark',
        background: {
            default: colors.gray[900],
            paper: colors.gray[800],
        },
        text: {
            primary: colors.gray[100],
            secondary: colors.gray[300],
            disabled: colors.gray[500],
        },
        divider: colors.gray[700],
    },
});
exports.default = exports.theme;
//# sourceMappingURL=theme.js.map