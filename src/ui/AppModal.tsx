import React, { useContext } from 'react';
import { Modal, ModalProps } from 'react-native';
import { RebuildingContext } from './rebuilding';

/**
 * The app's only dialog window. It closes before the screens are rebuilt: iOS
 * leaves a dialog on screen if its owner disappears while it is open.
 */
export function AppModal({ visible = true, ...props }: ModalProps) {
  const rebuilding = useContext(RebuildingContext);
  return <Modal {...props} visible={visible && !rebuilding} />;
}
