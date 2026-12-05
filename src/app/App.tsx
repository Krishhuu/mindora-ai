import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { ThemeProvider } from '@/app/ThemeProvider';
import { appRoutes } from '@/app/router';

const browserRouter = createBrowserRouter(appRoutes);

export function App() {
  return (
    <ThemeProvider>
      <RouterProvider router={browserRouter} />
    </ThemeProvider>
  );
}

export default App;
