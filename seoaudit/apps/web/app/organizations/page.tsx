import { getServerSession } from 'next-auth/next';
import { handler } from '@/lib/auth/auth';
import { redirect } from 'next/navigation';
import type { Session } from 'next-auth';
import connectMongoose from '@/lib/db/mongoose';
import { connectToDatabase } from '@/lib/db/mongo';
import Membership from '@/lib/models/Membership';
import Link from 'next/link';
import { CreateOrganizationForm } from '@/components/CreateOrganizationForm';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/Card';
import { isOrgRole } from '@/lib/auth/permissions';
import { TranslatedText } from '@/components/TranslatedText';

export default async function OrganizationsPage() {
  const session = (await getServerSession(handler)) as Session | null;

  if (!session?.user?.email) {
    redirect('/login');
  }

  // Get user ID
  if (!session.user.id) {
    const { db } = await connectToDatabase();
    const usersCollection = db.collection('users');
    const user = await usersCollection.findOne({ email: session.user.email });
    if (user) {
      session.user.id = user._id.toString();
    } else {
      redirect('/login');
    }
  }

  // Get all organizations for this user
  await connectMongoose();
  const memberships = await Membership.find({ userId: session.user.id })
    .populate('organizationId')
    .lean<
      Array<{ role: string; organizationId: { _id: unknown; name: string; createdAt: Date } }>
    >();

  const organizations = memberships.map((m) => ({
    id: String(m.organizationId._id),
    name: m.organizationId.name,
    role: m.role,
    createdAt: m.organizationId.createdAt,
  }));

  if (organizations.length === 0) {
    // Cuenta nueva: paso de crear la primera organización, con el mismo ancho y tarjeta que AuthLayout
    return (
      // La cabecera global mide 4rem
      <main className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-base-100 px-4 py-10 sm:px-8">
        <div className="card w-full max-w-md bg-base-100 border border-base-300 shadow-xl">
          <div className="card-body gap-6 p-6 sm:p-8">
            <h1 className="text-2xl font-bold text-base-content"><TranslatedText path="onboarding.organization.title" /></h1>
            <CreateOrganizationForm variant="onboarding" />
          </div>
        </div>
      </main>
    );
  }

  // Existing user: show all organizations
  return (
    <div className="min-h-screen bg-base-100">
      <div className="max-w-2xl mx-auto p-4 md:p-8">
        <h1 className="text-4xl font-bold mb-8"><TranslatedText path="organizationsList.title" /></h1>

        <div className="space-y-6">
          {/* Organizations List Card */}
          <Card>
            <CardHeader>
              <CardTitle>
                <TranslatedText path="organizationsList.yours" /> ({organizations.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-0">
              <div className="divide-y divide-base-300">
                {organizations.map((org) => (
                  <div
                    key={org.id}
                    className="p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4 hover:bg-base-200/50 transition-colors"
                  >
                    <div className="min-w-0">
                      <h3 className="font-semibold text-base-content break-words">
                        {org.name}
                      </h3>
                      <p className="text-sm text-base-content/70 mt-1">
                        <TranslatedText path="organizationSettings.role" />: <span className="capitalize font-medium text-base-content">{isOrgRole(org.role) ? <TranslatedText path={`team.roles.${org.role}`} /> : org.role}</span>
                      </p>
                    </div>
                    <Link
                      href={`/dashboard?org=${org.id}`}
                      className="btn btn-primary btn-sm"
                    >
                      <TranslatedText path="organizationsList.select" />
                    </Link>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Create Organization Form Card */}
          <Card>
            <CardHeader>
              <CardTitle><TranslatedText path="organizationsList.create" /></CardTitle>
            </CardHeader>
            <CardContent>
              <CreateOrganizationForm />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
