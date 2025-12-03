import { createRouter, RouterProvider } from "@tanstack/react-router";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "@/query/queryClient";
import { AuthProvider } from "@/hooks/useAuth";
import { ToastContextProvider } from "@/components/ui/toast";
import { routeTree } from "./routeTree.gen";

// Create router instance
const router = createRouter({
  routeTree,
  context: {
    queryClient,
  },
  defaultPreload: "intent",
  defaultPreloadStaleTime: 0,
});

// Register router for type safety
declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <ToastContextProvider>
          <RouterProvider router={router} />
        </ToastContextProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
