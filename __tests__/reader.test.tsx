import React from "react";
import { render, screen } from "@testing-library/react";
import ReaderContainer from "@/src/components/Reader/ReaderContainer";

describe("ReaderContainer", () => {
  it("renders theme and font controls", () => {
    render(
      <ReaderContainer>
        <div>child</div>
      </ReaderContainer>
    );
    expect(screen.getByText(/Theme:/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Decrease font size/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Increase font size/i)).toBeInTheDocument();
  });
});
