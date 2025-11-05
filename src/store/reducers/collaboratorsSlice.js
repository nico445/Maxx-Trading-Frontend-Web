
import { createSlice } from '@reduxjs/toolkit';

const collaboratorsSlice = createSlice({
  name: 'collaborators',
  initialState: {
    list: [],
  },
  reducers: {
    addCollaborator: (state, action) => {
      state.list.push(action.payload);
    
    },
  },
});

export const { addCollaborator } = collaboratorsSlice.actions;
export default collaboratorsSlice.reducer;