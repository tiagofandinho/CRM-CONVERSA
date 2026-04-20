-- Corrige o DEFAULT de role em profiles para ser compatível com o novo constraint
ALTER TABLE profiles ALTER COLUMN role SET DEFAULT 'agent';

-- Atualiza o trigger handle_new_user para definir role explicitamente
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    NEW.raw_user_meta_data->>'full_name',
    'agent'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
