import { ChevronDown } from 'lucide-react';
import type { ComponentPropsWithoutRef } from 'react';

export function InspectorSelect(props: ComponentPropsWithoutRef<'select'>) {
    return (
        <span className="inspector-select">
            <select {...props} />
            <ChevronDown size={15} aria-hidden="true" />
        </span>
    );
}
