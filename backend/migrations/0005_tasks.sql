CREATE TABLE tasks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    priority TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
    status TEXT NOT NULL DEFAULT 'todo' CHECK (status IN ('todo', 'in_progress', 'done')),
    due_at TIMESTAMPTZ,
    source_opportunity_id UUID REFERENCES opportunities (id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX tasks_user_due_idx ON tasks (user_id, due_at);

-- Satu tugas saran per peluang agar sinkronisasi berulang tidak membuat duplikat.
CREATE UNIQUE INDEX tasks_user_source_key
    ON tasks (user_id, source_opportunity_id)
    WHERE source_opportunity_id IS NOT NULL;
