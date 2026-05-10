import { useEffect, useRef } from "react";
import { driver, type Driver } from "driver.js";
import "driver.js/dist/driver.css";

export const TutorialGuide = () => {
  const driverRef = useRef<Driver | null>(null);

  useEffect(() => {
    // Initialize the driver instance
    const driverObj = driver({
      showProgress: true,
      smoothScroll: true,
      allowClose: true,
      overlayColor: "rgba(15, 23, 42, 0.75)",
      steps: [
        {
          element: "#palette-panel",
          popover: {
            title: "Service Palette",
            description: "Welcome to Cloud Architecture Animator! Drag and drop cloud services and grouping boundaries from here onto your canvas.",
            side: "right",
            align: "start"
          }
        },
        {
          element: "#canvas-panel",
          popover: {
            title: "Architecture Canvas",
            description: "Arrange your architecture here. To link nodes together, select a node and drag from the '+' handle that appears on its right side.",
            side: "bottom",
            align: "start"
          }
        },
        {
          element: "#inspector-panel",
          popover: {
            title: "Inspector Panel",
            description: "Select any element on the canvas to edit its properties, change styles, or add animation steps.",
            side: "left",
            align: "start"
          }
        },
        {
          element: "#timeline-panel",
          popover: {
            title: "Animation Timeline",
            description: "Build your presentation step-by-step. Use the playback controls to preview your animated architecture flow.",
            side: "top",
            align: "start"
          }
        },
        {
          element: "#toolbar-panel",
          popover: {
            title: "Tools & Export",
            description: "From the toolbar you can export your work to JSON or SVG, save locally, or present your architecture in full screen. Click the Help icon to replay this tour anytime.",
            side: "bottom",
            align: "end"
          }
        }
      ]
    });

    driverRef.current = driverObj;

    // Check if the user has seen the tutorial
    const hasSeenTutorial = localStorage.getItem("has_seen_tutorial");
    if (!hasSeenTutorial) {
      // Small delay to ensure the UI is fully rendered
      setTimeout(() => {
        driverObj.drive();
        localStorage.setItem("has_seen_tutorial", "true");
      }, 1000);
    }

    // Listen for manual restart events
    const handleStartTutorial = () => {
      driverObj.drive();
    };

    window.addEventListener("start-tutorial", handleStartTutorial);

    return () => {
      window.removeEventListener("start-tutorial", handleStartTutorial);
      if (driverRef.current?.isActive()) {
        driverRef.current.destroy();
      }
    };
  }, []);

  return null;
};
